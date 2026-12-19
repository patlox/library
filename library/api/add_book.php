<?php
require "db.php";

$data = json_decode(file_get_contents("php://input"), true);

$title  = trim($data["title"] ?? "");
$author = trim($data["author"] ?? "");
$year   = (int)($data["year"] ?? 0);
$cover  = trim($data["cover"] ?? "");

$maxYear = (int)date("Y");

if ($title === "") {
    http_response_code(400);
    echo json_encode(["error" => "Введите название книги."], JSON_UNESCAPED_UNICODE);
    exit;
}
if ($author === "") {
    http_response_code(400);
    echo json_encode(["error" => "Введите автора книги."], JSON_UNESCAPED_UNICODE);
    exit;
}
if ($year < 1000 || $year > $maxYear) {
    http_response_code(400);
    echo json_encode(["error" => "Введите корректный год издания (1000–$maxYear)."], JSON_UNESCAPED_UNICODE);
    exit;
}

$stmt = $conn->prepare("INSERT INTO books (title, author, year, available, cover) VALUES (?, ?, ?, 1, ?)");
$stmt->bind_param("ssis", $title, $author, $year, $cover);

if (!$stmt->execute()) {
    http_response_code(500);
    echo json_encode(["error" => "Ошибка добавления книги."], JSON_UNESCAPED_UNICODE);
    exit;
}

echo json_encode([
    "id" => $stmt->insert_id,
    "title" => $title,
    "author" => $author,
    "year" => $year,
    "available" => true,
    "cover" => $cover
], JSON_UNESCAPED_UNICODE);