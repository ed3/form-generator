let texts = ['text','password','email','file','date','time','tel'];
let btns = ['button','submit','reset'];
const formTitle = document.getElementById('form-details');
const draggables = document.querySelectorAll('.draggable');
const canvas = document.getElementById('canvas');
const form = document.getElementById('dynamic-form');
const saveBtn = document.getElementById('save-btn');
//modal for fields
const modal = document.getElementById('options-modal');
const mfLabel = document.getElementById('modal-field-label');
const mfId = document.getElementById('modal-field-id');
const mfType = document.getElementById('modal-field-type');
const mfName = document.getElementById('modal-field-name');
const mfClass = document.getElementById('modal-field-class');
const mfValue = document.getElementById('modal-field-value');
const mfPlaceholder = document.getElementById('modal-field-placeholder');
const placeholderContainer = document.getElementById('placeholder-container');
const modalDeleteBtn = document.getElementById('modal-delete-btn');
const modalSaveBtn = document.getElementById('modal-save-btn');
//modal for form
const formConfigBtn = document.getElementById('form-config-btn');
const formModal = document.getElementById('form-modal');
const formMethodInput = document.getElementById('form-method');
const formActionInput = document.getElementById('form-action');
const formIdInput = document.getElementById('form-id');
const formNameInput = document.getElementById('form-name');
const formClass = document.getElementById('form-class');
const formApplyBtn = document.getElementById('form-apply-btn');
// Start dnd (sort fields)
function attachFieldEvents(field) {
	field.setAttribute('draggable', true);
	field.addEventListener('dragstart', (e) => {
		field.classList.add('dragging');
		draggedType = null;
	});
	field.addEventListener('dragend', () => {
		field.classList.remove('dragging');
	});
}
form.addEventListener('dragover', e => {
	e.preventDefault();
	const afterElement = getDragAfterElement(form, e.clientY);
	const currentDragging = document.querySelector('.dragging');
	if (currentDragging) {
		if (afterElement == null) {
			form.appendChild(currentDragging);
		} else {
			form.insertBefore(currentDragging, afterElement);
		}
	}
});
form.addEventListener('drop', e => {
	e.preventDefault();
	if (!draggedType) return;
	const fieldHTML = createField(draggedType);
	const tempDiv = document.createElement('div');
	tempDiv.innerHTML = fieldHTML;
	const newField = tempDiv.firstElementChild;
	const afterElement = getDragAfterElement(form, e.clientY);
	if (afterElement == null) {
		form.appendChild(newField);
	} else {
		form.insertBefore(newField, afterElement);
	}
	attachFieldEvents(newField);
	draggedType = null;
});
function getDragAfterElement(container, y) {
	const draggableElements = [...container.querySelectorAll('.form-group:not(.dragging)')];
	return draggableElements.reduce((closest, child) => {
		const box = child.getBoundingClientRect();
		const offset = y - box.top - box.height / 2;
		if (offset < 0 && offset > closest.offset) {
			return { offset: offset, element: child };
		} else {
			return closest;
		}
	}, { offset: Number.NEGATIVE_INFINITY }).element;
}// End dnd
// Restore
const formLoadBtn = document.getElementById('form-load-btn');
formLoadBtn.addEventListener('click', () => {
	fetch('form_structure.json')
	.then(response => {
		if (!response.ok) alert("No saved structure found.");
		return response.json();
	})
	.then(data => {
		form.textContent = '';
		// Restore Form Properties
		const props = data.form_properties;
		formTitle.innerHTML = props.name;
		form.setAttribute('method', props.method || 'POST');
		form.setAttribute('action', props.action || '');
		form.setAttribute('id', props.id || '');
		form.setAttribute('name', props.name || '');
		form.setAttribute('class', props.class || '');
		// Restore Fields
		if (data.fields && Array.isArray(data.fields)) {
			data.fields.forEach(field => {
				const fieldHTML = restoreField(field);
				const tempDiv = document.createElement('div');
				tempDiv.innerHTML = fieldHTML;
				const newField = tempDiv.firstElementChild;
				form.appendChild(newField);
				attachFieldEvents(newField);
			});
		}
	})
	.catch(err => console.log('Error form:', err.message));
});
function restoreField(field) {
	let aHtml = '';
	let fid = field.id ? ` id="${field.id}" ` : ``;
	let fname = field.name ? ` name="${field.name}" ` : ``;
	let fclass = field.class ? ` class="${field.class}" ` : ``;
	let fvalue = field.value ? ` value="${field.value}" ` : ``;
	let fplaceholder = field.placeholder ? ` placeholder="${field.placeholder}"` : ``;
	let fval = field.value || '';
	let lb = `<label>${field.label}</label>`;

	if (field.type === 'hidden') {
		aHtml = `Hidden<input type="hidden"${fid}${fname}${fvalue}>`;
	} else if (texts.indexOf(field.type) >= 0) {
		aHtml = lb+`<input type="${field.type}"${fid}${fname}${fclass}${fplaceholder}${fvalue}>`;
		field.type = 'text';
	} else if (field.type === 'checkbox') {
		aHtml = lb+`<input type="checkbox" onclick="event.stopPropagation()"${fid}${fname}${fclass}${fvalue}>`;
	} else if (field.type === 'radio') {
		aHtml = lb+`<input type="radio" onclick="event.stopPropagation()"${fid}${fname}${fclass}${fvalue}>`;
	} else if (field.type === 'textarea') {
		aHtml = lb+`<textarea${fid}${fname}${fclass}${fplaceholder}>${fval}</textarea>`;
	} else if (field.type === 'select') {
		aHtml = lb+`<select${fid}${fname}${fclass}${fplaceholder} onclick="event.stopPropagation()">`;
		if (fval) {
			if (typeof fval === 'object') {
				for (const [key, val] of Object.entries(fval)) {aHtml += `<option value="${key}">${val}</option>`;}
			} else {
				fval.forEach((opt, i) => {aHtml += `<option value="${i}">${opt}</option>`;});
			}
		}
		aHtml += `</select>`;
	} else if (btns.indexOf(field.type) >= 0) {
		aHtml = `<button type="${field.type}" onclick="return false;"${fid}${fname}${fclass}>${fval}</button>`;
		field.type = 'button';
	}
	return `<div class="form-group" data-field-type="${field.type}" onclick="openOptions(this)">${aHtml}</div>`;
}// End Restore
let draggedType = null;
let activeField = null;
// Drag and Drop
draggables.forEach(draggable => {
	draggable.addEventListener('dragstart', () => draggedType = draggable.getAttribute('data-type'));
});
canvas.addEventListener('dragover', e => e.preventDefault());
canvas.addEventListener('drop', e => {
	e.preventDefault();
	if (!draggedType) return;
	const fieldHTML = createField(draggedType);
	form.insertAdjacentHTML('beforeend', fieldHTML);
	draggedType = null;
});
function createField(ty) {
	const id = 'field-' + Date.now();
	let aHtml = '',lb='<label></label>';
	if (ty === 'hidden') aHtml = `Hidden<input type="hidden" name="${id}">`;
	if (ty === 'text') aHtml = lb+`<input type="text" name="${id}">`;
	if (ty === 'textarea') aHtml = lb+`<textarea name="${id}"></textarea>`;
	if (ty === 'select') aHtml = lb+`<select name="${id}" onclick="event.stopPropagation()"><option>Option1</option></select>`;
	if (ty === 'checkbox') aHtml = lb+`<input type="checkbox" name="${id}" onclick="event.stopPropagation()" />`;
	if (ty === 'radio') aHtml = lb+`<input type="radio" name="${id}" onclick="event.stopPropagation()" />`;
	if (ty === 'button') aHtml = `<button name="${id}" onclick="return false;">Button</button>`;
	return `<div class="form-group" data-field-type="${ty}" onclick="openOptions(this)">${aHtml}</div>`;
}
// Open Dialog when click on field
function openOptions(fieldElement) {
	activeField = fieldElement;
	const dtype = fieldElement.getAttribute('data-field-type');
	const currentLabel = fieldElement.querySelector('label') || '';
	const inputElement = fieldElement.querySelector('input, textarea, select, button');
	mfLabel.parentNode.style.display = '';
	mfLabel.value = currentLabel.innerText;
	mfType.parentNode.style.display = 'none';
	mfClass.parentNode.style.display = '';
	placeholderContainer.style.display = '';
	mfId.value = inputElement.getAttribute('id') || '';
	mfName.value = inputElement.getAttribute('name') || '';
	mfClass.value = inputElement.getAttribute('class') || '';
	mfPlaceholder.value = inputElement.getAttribute('placeholder') || '';
	let typ = inputElement.getAttribute('type');
	if (["hidden","text","checkbox","radio"].indexOf(dtype) >= 0) {
		mfValue.value = inputElement.getAttribute('value') || '';
	} else if (dtype === 'textarea' || dtype === 'button') {
		mfValue.value = inputElement.innerHTML || '';
	}
	if (dtype === 'select') {
		let txt={};
		for (let i = 0; i < inputElement.length; i++) {
		txt[inputElement.options[i].value] = inputElement.options[i].text;
		}
		mfValue.value = JSON.stringify(txt);
		placeholderContainer.style.display = 'none';
	} else if (dtype === 'hidden') {
		mfLabel.parentNode.style.display = 'none';
		mfClass.parentNode.style.display = 'none';
		placeholderContainer.style.display = 'none';
	} else if (dtype === 'text') {
		mfType.parentNode.style.display = '';
		let tx = '';
		texts.forEach(tt=>{
		tx += `<option value="${tt}" ${tt===typ ? ' selected':''}>${tt}</option>`;
		});
		mfType.innerHTML = tx;
	} else if (dtype === 'button') {
		mfType.parentNode.style.display = '';
		let bt = '';
		btns.forEach(bn=>{
		bt += `<option value="${bn}" ${bn===typ ? ' selected':''}>${bn}</option>`;
		});
		mfType.innerHTML = bt;
		mfLabel.parentNode.style.display = 'none';
		placeholderContainer.style.display = 'none';
	} else if (dtype === 'checkbox' || dtype === 'radio') {
		placeholderContainer.style.display = 'none';
	}
	modal.style.display = 'flex';
}
// Save modification from dialog
modalSaveBtn.addEventListener('click', () => {
	if (!activeField) return;
	const dtype = activeField.getAttribute('data-field-type');
	const lb = activeField.querySelector('label')||'';
	lb.innerText = mfLabel.value;
	const aq = activeField.querySelector('input,textarea,select,button');
	aq.setAttribute('id', mfId.value);
	aq.setAttribute('name', mfName.value);
	aq.setAttribute('class', mfClass.value);
	if (['text','button'].indexOf(dtype) >= 0) {
		activeField.querySelector('input,button').setAttribute('type', mfType.value);
	}
	if (['hidden','text','checkbox','radio'].indexOf(dtype) >= 0) {
		activeField.querySelector('input').setAttribute('value', mfValue.value);
	} else if (dtype === 'textarea' || dtype === 'button') {
		activeField.querySelector('textarea,button').innerText = mfValue.value;
	} else if (dtype === 'select') {
		let fval = JSON.parse(mfValue.value), vals='';
		for (const [key, val] of Object.entries(fval)) {
			vals += `<option value="${key}">${val}</option>`;
		}
		activeField.querySelector('select').innerHTML = vals;
	}
	if (["select","button","hidden"].indexOf(dtype) < 0) {
		activeField.querySelector('input, textarea').setAttribute('placeholder', mfPlaceholder.value);
	}
	closeModal(modal);
});
// Delete selected field
modalDeleteBtn.addEventListener('click', () => {
	if (activeField) {
		activeField.remove();
		closeModal(modal);
	}
});
function closeModal(el) {
	el.style.display = 'none';
	activeField = null;
}
// close modal if click outside
document.addEventListener('click', (e) => {
	if (e.target === modal || e.target === formModal) closeModal(e.target);
});
formConfigBtn.addEventListener('click', () => {
	formMethodInput.value = form.getAttribute('method') || 'POST';
	formActionInput.value = form.getAttribute('action') || '';
	formIdInput.value = form.getAttribute('id') || '';
	formNameInput.value = form.getAttribute('name') || '';
	formClass.value = form.getAttribute('class') || '';
	formModal.style.display = 'flex';
});
formApplyBtn.addEventListener('click', () => {
	formTitle.innerHTML = formNameInput.value;
	form.setAttribute('method', formMethodInput.value);
	form.setAttribute('action', formActionInput.value);
	form.setAttribute('id', formIdInput.value);
	form.setAttribute('name', formNameInput.value);
	form.setAttribute('class', formClass.value);
	formModal.style.display = 'none';
});
// save form
saveBtn.addEventListener('click', () => {
	const fields = [];
	const formFields = form.querySelectorAll('.form-group');
	formFields.forEach(group => {
		const label = (group.querySelector('label') ||'').innerText;
		const input = group.querySelector('input, textarea, select, button');
		const type = group.querySelector('input, button') ? input.getAttribute('type') : group.getAttribute('data-field-type');
		let value = '';
		if(group.querySelector('textarea, button')) value = input.innerHTML;
		else if(group.querySelector('select')) {
			let opts = {},els=input.options;
			for (let i = 0; i < els.length; i++) {
			let opt = els[i];
			opts[opt.value || opt.text] = opt.text;
			}
			value = opts;
		} else value = input.getAttribute('value');
		const placeholder = (['select'].indexOf(type) < 0) ? input.getAttribute('placeholder') : '';
		fields.push({type, label, id: input.getAttribute('id'),
			name: input.getAttribute('name'), class: input.getAttribute('class'), value, placeholder});
	});
	const formData = {
		form_properties: {
			method: form.getAttribute('method'), action: form.getAttribute('action'),
			id: form.getAttribute('id'), name: form.getAttribute('name'), class: form.getAttribute('class')
		},
		fields: fields
	};
	fetch('save.php', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(formData)})
	.then(res => res.json()).then(data => alert(data.message));
});