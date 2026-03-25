<?php
require_once __DIR__ . '/../api/helpers.php';

function requireAuth(PDO $pdo): array
{
    $token = getBearerToken();
    if (!$token) {
        jsonResponse(['message' => 'Token manquant'], 401);
    }
    $stmt = $pdo->prepare('SELECT id, nom, email FROM admins WHERE api_token = :token');
    $stmt->execute(['token' => $token]);
    $admin = $stmt->fetch();
    if (!$admin) {
        jsonResponse(['message' => 'Token invalide'], 401);
    }
    return $admin;
}
