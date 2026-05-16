<?php
header('Content-Type: application/json');
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
	$inputData = file_get_contents('php://input');
	if (empty($inputData)) {
		echo json_encode(['status' => 'error', 'message' => 'No data received.']);
		exit;
	}
	if (file_put_contents('form_structure.json', $inputData)) {
		echo json_encode(['status' => 'success', 'message' => 'Form structure was saved!']);
	} else {
		echo json_encode(['status' => 'error', 'message' => 'Error to write file.']);
	}
} else {
	echo json_encode(['status' => 'error', 'message' => 'Method not allowed.']);
}