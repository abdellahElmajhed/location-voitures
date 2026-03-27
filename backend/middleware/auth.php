<?php
require_once __DIR__ . '/../api/helpers.php';

function requireAuth(PDO $pdo): array
{
    $token = getBearerToken();
    if (!$token) {
        jsonResponse(['message' => 'Token manquant'], 401);
    }
    $stmt = $pdo->prepare('SELECT id, nom, email, role, status FROM admins WHERE api_token = :token');
    $stmt->execute(['token' => $token]);
    $admin = $stmt->fetch();
    if (!$admin) {
        jsonResponse(['message' => 'Token invalide'], 401);
    }
    return $admin;
}

function requireSuperAdmin(array $admin): void
{
    if (($admin['role'] ?? null) !== 'super_admin') {
        jsonResponse(['message' => 'Acces reserve au super admin'], 403);
    }
}

function requireAdminRole(array $admin): void
{
    if (($admin['role'] ?? null) !== 'admin') {
        jsonResponse(['message' => 'Acces reserve aux admins gestionnaires'], 403);
    }
    if (($admin['status'] ?? null) === 'blocked') {
        jsonResponse(['message' => 'Votre compte admin est bloque'], 403);
    }
}
