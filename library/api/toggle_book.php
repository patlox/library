<?php
require "db.php";

$data = json_decode(file_get_contents("php://input"), true);
$id = (int)($data["id"] ?? 0);

if ($id <= 0) {
    http_response_code(400);
    echo json_encode(["error" => "Некорректный id."], JSON_UNESCAPED_UNICODE);
    exit;
}

$stmt = $conn->prepare("UPDATE books SET available = NOT available WHERE id = ?");
$stmt->bind_param("i", $id);
$stmt->execute();

$result = $conn->query("SELECT available FROM books WHERE id = $id");
$row = $result->fetch_assoc();

echo json_encode(["id" => $id, "available" => (bool)$row["available"]]);