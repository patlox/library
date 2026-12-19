<?php
require "db.php";

$result = $conn->query("SELECT id, title, author, year, available, cover FROM books ORDER BY id");
$books = [];

while ($row = $result->fetch_assoc()) {
    $row["id"] = (int)$row["id"];
    $row["year"] = (int)$row["year"];
    $row["available"] = (bool)$row["available"];
    $books[] = $row;
}

echo json_encode($books, JSON_UNESCAPED_UNICODE);