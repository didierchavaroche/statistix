<?php
header('Content-Type: application/json');

$station = $_GET['station'] ?? '';
$start = $_GET['start'] ?? '';
$end = $_GET['end'] ?? '';
$token = $_GET['token'] ?? '';

$url = "https://www.infoclimat.fr/opendata/?version=2&method=get&format=json&stations[]=$station&start=$start&end=$end&token=$token";

$response = file_get_contents($url);

echo $response; 