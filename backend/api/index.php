<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../api/helpers.php';
require_once __DIR__ . '/../middleware/auth.php';

$config = require __DIR__ . '/../config/config.php';
$pdo = (new Database($config))->getConnection();

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$segments = array_values(array_filter(explode('/', trim($path, '/'))));
$method = $_SERVER['REQUEST_METHOD'];
$route = implode('/', array_slice($segments, -2));

try {
    if ($method === 'POST' && str_ends_with($path, '/register')) {
        $data = getJsonBody();
        if (empty($data['nom']) || empty($data['email']) || empty($data['mot_de_passe'])) {
            jsonResponse(['message' => 'Champs requis manquants'], 422);
        }
        $stmt = $pdo->prepare('INSERT INTO admins (nom, email, mot_de_passe) VALUES (:nom, :email, :pwd)');
        $stmt->execute([
            'nom' => $data['nom'],
            'email' => $data['email'],
            'pwd' => password_hash($data['mot_de_passe'], PASSWORD_BCRYPT),
        ]);
        jsonResponse(['message' => 'Compte admin cree'], 201);
    }

    if ($method === 'POST' && str_ends_with($path, '/login')) {
        $data = getJsonBody();
        $stmt = $pdo->prepare('SELECT * FROM admins WHERE email = :email');
        $stmt->execute(['email' => $data['email'] ?? '']);
        $admin = $stmt->fetch();
        if (!$admin || !password_verify($data['mot_de_passe'] ?? '', $admin['mot_de_passe'])) {
            jsonResponse(['message' => 'Identifiants invalides'], 401);
        }
        $token = bin2hex(random_bytes(32));
        $pdo->prepare('UPDATE admins SET api_token = :token WHERE id = :id')->execute(['token' => $token, 'id' => $admin['id']]);
        jsonResponse(['token' => $token, 'admin' => ['id' => $admin['id'], 'nom' => $admin['nom'], 'email' => $admin['email']]]);
    }

    if ($method === 'POST' && str_ends_with($path, '/logout')) {
        $admin = requireAuth($pdo);
        $pdo->prepare('UPDATE admins SET api_token = NULL WHERE id = :id')->execute(['id' => $admin['id']]);
        jsonResponse(['message' => 'Deconnexion reussie']);
    }

    if ($method === 'GET' && str_ends_with($path, '/cars')) {
        $stmt = $pdo->query('SELECT * FROM voitures ORDER BY id DESC');
        jsonResponse(['data' => $stmt->fetchAll()]);
    }

    if ($method === 'GET' && preg_match('#/cars/(\d+)$#', $path, $m)) {
        $stmt = $pdo->prepare('SELECT * FROM voitures WHERE id = :id');
        $stmt->execute(['id' => $m[1]]);
        jsonResponse(['data' => $stmt->fetch()]);
    }

    if ($method === 'POST' && str_ends_with($path, '/cars')) {
        $admin = requireAuth($pdo);
        $data = getJsonBody();
        $sql = 'INSERT INTO voitures (admin_id, marque, modele, nom, annee, prix_jour, carburant, transmission, places, description, image, statut)
                VALUES (:admin_id, :marque, :modele, :nom, :annee, :prix_jour, :carburant, :transmission, :places, :description, :image, :statut)';
        $pdo->prepare($sql)->execute([
            'admin_id' => $admin['id'],
            'marque' => $data['marque'] ?? '',
            'modele' => $data['modele'] ?? '',
            'nom' => $data['nom'] ?? '',
            'annee' => $data['annee'] ?? null,
            'prix_jour' => $data['prix_jour'] ?? 0,
            'carburant' => $data['carburant'] ?? '',
            'transmission' => $data['transmission'] ?? '',
            'places' => $data['places'] ?? 5,
            'description' => $data['description'] ?? '',
            'image' => $data['image'] ?? null,
            'statut' => $data['statut'] ?? 'disponible',
        ]);
        jsonResponse(['message' => 'Voiture ajoutee'], 201);
    }

    if ($method === 'PUT' && preg_match('#/cars/(\d+)$#', $path, $m)) {
        requireAuth($pdo);
        $data = getJsonBody();
        $data['id'] = $m[1];
        $sql = 'UPDATE voitures SET marque=:marque, modele=:modele, nom=:nom, annee=:annee, prix_jour=:prix_jour, carburant=:carburant,
                transmission=:transmission, places=:places, description=:description, image=:image, statut=:statut WHERE id=:id';
        $pdo->prepare($sql)->execute($data);
        jsonResponse(['message' => 'Voiture modifiee']);
    }

    if ($method === 'DELETE' && preg_match('#/cars/(\d+)$#', $path, $m)) {
        requireAuth($pdo);
        $pdo->prepare('DELETE FROM voitures WHERE id = :id')->execute(['id' => $m[1]]);
        jsonResponse(['message' => 'Voiture supprimee']);
    }

    if ($method === 'GET' && str_ends_with($path, '/stats')) {
        requireAuth($pdo);
        $stats = [
            'total_voitures' => $pdo->query('SELECT COUNT(*) FROM voitures')->fetchColumn(),
            'disponibles' => $pdo->query("SELECT COUNT(*) FROM voitures WHERE statut='disponible'")->fetchColumn(),
            'louees' => $pdo->query("SELECT COUNT(*) FROM voitures WHERE statut='louee'")->fetchColumn(),
            'indisponibles' => $pdo->query("SELECT COUNT(*) FROM voitures WHERE statut='indisponible'")->fetchColumn(),
            'total_admins' => $pdo->query('SELECT COUNT(*) FROM admins')->fetchColumn(),
            'total_reservations' => $pdo->query('SELECT COUNT(*) FROM reservations')->fetchColumn(),
            'revenu_total' => $pdo->query("SELECT COALESCE(SUM(montant),0) FROM reservations WHERE statut='validee'")->fetchColumn(),
        ];
        jsonResponse(['data' => $stats]);
    }

    if ($method === 'POST' && str_ends_with($path, '/contacts')) {
        $data = getJsonBody();
        $pdo->prepare('INSERT INTO contacts (nom, email, message) VALUES (:nom, :email, :message)')
            ->execute(['nom' => $data['nom'] ?? '', 'email' => $data['email'] ?? '', 'message' => $data['message'] ?? '']);
        jsonResponse(['message' => 'Message enregistre'], 201);
    }

    jsonResponse(['message' => 'Route introuvable'], 404);
} catch (Throwable $e) {
    jsonResponse(['message' => 'Erreur serveur', 'error' => $e->getMessage()], 500);
}
