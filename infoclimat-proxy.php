<?php
header('Content-Type: application/json');
$station = isset($_GET['station']) ? $_GET['station'] : '';
$start = isset($_GET['start']) ? $_GET['start'] : '';
$end = isset($_GET['end']) ? $_GET['end'] : '';
$token = isset($_GET['token']) ? $_GET['token'] : '';
$url = "https://www.infoclimat.fr/opendata/?version=2&method=get&format=json&stations[]=$station&start=$start&end=$end&token=$token";

// Optionnel : sécuriser l'accès (par exemple, vérifier l'origine ou ajouter un mot de passe)

$context = stream_context_create([
    'http' => [
        'timeout' => 10 // Timeout de 10 secondes
    ]
]);

$response = @file_get_contents($url, false, $context);
if ($response === FALSE) {
    http_response_code(502);
    echo json_encode(["status" => "error", "message" => "Erreur lors de la récupération des données depuis Infoclimat."]);
    exit;
}
echo $response; 