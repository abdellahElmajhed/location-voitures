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
$method = getRequestMethod();

try {
    if ($method === 'GET' && str_ends_with($path, '/setup-status')) {
        $adminCount = (int) $pdo->query('SELECT COUNT(*) FROM admins')->fetchColumn();
        $superAdminCount = (int) $pdo->query("SELECT COUNT(*) FROM admins WHERE role = 'super_admin'")->fetchColumn();
        jsonResponse([
            'data' => [
                'admin_count' => $adminCount,
                'has_super_admin' => $superAdminCount > 0,
                'can_create_first_super_admin' => $adminCount === 0,
            ],
        ]);
    }

    if ($method === 'POST' && str_ends_with($path, '/register')) {
        $data = getRequestData();
        if (empty($data['nom']) || empty($data['email']) || empty($data['mot_de_passe'])) {
            jsonResponse(['message' => 'Champs requis manquants'], 422);
        }
        $stmt = $pdo->prepare(
            "INSERT INTO admins (nom, email, mot_de_passe, role, status) VALUES (:nom, :email, :pwd, 'admin', 'active')"
        );
        $stmt->execute([
            'nom' => $data['nom'],
            'email' => $data['email'],
            'pwd' => password_hash($data['mot_de_passe'], PASSWORD_BCRYPT),
        ]);
        jsonResponse(['message' => 'Compte admin cree'], 201);
    }

    if ($method === 'POST' && str_ends_with($path, '/login')) {
        $data = getRequestData();
        $stmt = $pdo->prepare('SELECT * FROM admins WHERE email = :email');
        $stmt->execute(['email' => $data['email'] ?? '']);
        $admin = $stmt->fetch();
        if (!$admin || !password_verify($data['mot_de_passe'] ?? '', $admin['mot_de_passe'])) {
            jsonResponse(['message' => 'Identifiants invalides'], 401);
        }
        if (($admin['status'] ?? 'active') === 'blocked') {
            jsonResponse(['message' => 'Votre compte admin est bloque'], 403);
        }

        $token = bin2hex(random_bytes(32));
        $pdo->prepare('UPDATE admins SET api_token = :token WHERE id = :id')->execute(['token' => $token, 'id' => $admin['id']]);
        jsonResponse([
            'token' => $token,
            'admin' => [
                'id' => $admin['id'],
                'nom' => $admin['nom'],
                'email' => $admin['email'],
                'role' => $admin['role'],
                'status' => $admin['status'],
            ],
        ]);
    }

    if ($method === 'POST' && str_ends_with($path, '/logout')) {
        $admin = requireAuth($pdo);
        $pdo->prepare('UPDATE admins SET api_token = NULL WHERE id = :id')->execute(['id' => $admin['id']]);
        jsonResponse(['message' => 'Deconnexion reussie']);
    }

    if ($method === 'GET' && str_ends_with($path, '/cars')) {
        $managed = ($_GET['managed'] ?? '') === '1';

        if ($managed) {
            $admin = requireAuth($pdo);
            requireAdminRole($admin);

            $stmt = $pdo->prepare(
                'SELECT v.*, a.nom AS admin_nom, a.email AS admin_email
                 FROM voitures v
                 INNER JOIN admins a ON a.id = v.admin_id
                 WHERE v.admin_id = :admin_id
                 ORDER BY v.id DESC'
            );
            $stmt->execute(['admin_id' => $admin['id']]);
            $cars = $stmt->fetchAll();
            foreach ($cars as &$car) {
                $car['image'] = normalizeImageUrl($car['image'] ?? null);
            }
            jsonResponse(['data' => $cars]);
        }

        $stmt = $pdo->query(
            'SELECT v.*, a.nom AS admin_nom, a.email AS admin_email
             FROM voitures v
             INNER JOIN admins a ON a.id = v.admin_id
             ORDER BY v.id DESC'
        );
        $cars = $stmt->fetchAll();
        foreach ($cars as &$car) {
            $car['image'] = normalizeImageUrl($car['image'] ?? null);
        }
        jsonResponse(['data' => $cars]);
    }

    if ($method === 'GET' && preg_match('#/cars/(\d+)$#', $path, $m)) {
        $stmt = $pdo->prepare(
            'SELECT v.*, a.nom AS admin_nom, a.email AS admin_email
             FROM voitures v
             INNER JOIN admins a ON a.id = v.admin_id
             WHERE v.id = :id'
        );
        $stmt->execute(['id' => $m[1]]);
        $car = $stmt->fetch();
        if ($car) {
            $car['image'] = normalizeImageUrl($car['image'] ?? null);
        }
        jsonResponse(['data' => $car]);
    }

    if ($method === 'POST' && str_ends_with($path, '/cars')) {
        $admin = requireAuth($pdo);
        requireAdminRole($admin);
        $data = getRequestData();
        $imagePath = storeUploadedImage() ?? ($data['image'] ?? null);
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
            'image' => $imagePath,
            'statut' => $data['statut'] ?? 'disponible',
        ]);
        jsonResponse(['message' => 'Voiture ajoutee'], 201);
    }

    if ($method === 'PUT' && preg_match('#/cars/(\d+)$#', $path, $m)) {
        $admin = requireAuth($pdo);
        requireAdminRole($admin);
        $payload = getRequestData();
        $existingCarStmt = $pdo->prepare('SELECT admin_id, image FROM voitures WHERE id = :id');
        $existingCarStmt->execute(['id' => $m[1]]);
        $existingCar = $existingCarStmt->fetch();
        if (!$existingCar || (int) $existingCar['admin_id'] !== (int) $admin['id']) {
            jsonResponse(['message' => 'Vous ne pouvez modifier que vos voitures'], 403);
        }

        $imagePath = storeUploadedImage() ?? ($payload['image'] ?? $existingCar['image']);
        $data = [
            'id' => $m[1],
            'marque' => $payload['marque'] ?? '',
            'modele' => $payload['modele'] ?? '',
            'nom' => $payload['nom'] ?? '',
            'annee' => $payload['annee'] ?? null,
            'prix_jour' => $payload['prix_jour'] ?? 0,
            'carburant' => $payload['carburant'] ?? '',
            'transmission' => $payload['transmission'] ?? '',
            'places' => $payload['places'] ?? 5,
            'description' => $payload['description'] ?? '',
            'image' => $imagePath,
            'statut' => $payload['statut'] ?? 'disponible',
        ];

        $sql = 'UPDATE voitures SET marque=:marque, modele=:modele, nom=:nom, annee=:annee, prix_jour=:prix_jour, carburant=:carburant,
                transmission=:transmission, places=:places, description=:description, image=:image, statut=:statut WHERE id=:id';
        $pdo->prepare($sql)->execute($data);
        jsonResponse(['message' => 'Voiture modifiee']);
    }

    if ($method === 'DELETE' && preg_match('#/cars/(\d+)$#', $path, $m)) {
        $admin = requireAuth($pdo);
        requireAdminRole($admin);

        $ownerId = $pdo->prepare('SELECT admin_id FROM voitures WHERE id = :id');
        $ownerId->execute(['id' => $m[1]]);
        $carAdminId = $ownerId->fetchColumn();
        if (!$carAdminId || (int) $carAdminId !== (int) $admin['id']) {
            jsonResponse(['message' => 'Vous ne pouvez supprimer que vos voitures'], 403);
        }

        $pdo->prepare('DELETE FROM voitures WHERE id = :id')->execute(['id' => $m[1]]);
        jsonResponse(['message' => 'Voiture supprimee']);
    }

    if ($method === 'POST' && str_ends_with($path, '/reservations')) {
        $data = getRequestData();
        if (
            empty($data['voiture_id']) ||
            empty($data['client_nom']) ||
            empty($data['date_debut']) ||
            empty($data['date_fin']) ||
            (empty($data['client_email']) && empty($data['client_phone']))
        ) {
            jsonResponse(['message' => 'Informations de reservation manquantes'], 422);
        }
        if (strtotime($data['date_fin']) < strtotime($data['date_debut'])) {
            jsonResponse(['message' => 'Les dates de reservation sont invalides'], 422);
        }

        $carStmt = $pdo->prepare('SELECT id, prix_jour, statut FROM voitures WHERE id = :id');
        $carStmt->execute(['id' => $data['voiture_id']]);
        $car = $carStmt->fetch();
        if (!$car) {
            jsonResponse(['message' => 'Voiture introuvable'], 404);
        }
        if (($car['statut'] ?? '') !== 'disponible') {
            jsonResponse(['message' => 'Cette voiture nest pas disponible pour une nouvelle reservation'], 409);
        }

        $days = max(1, (int) ceil((strtotime($data['date_fin']) - strtotime($data['date_debut'])) / 86400) + 1);
        $montant = (float) $car['prix_jour'] * $days;

        $stmt = $pdo->prepare(
            'INSERT INTO reservations (voiture_id, client_nom, client_email, client_phone, date_debut, date_fin, statut, montant)
             VALUES (:voiture_id, :client_nom, :client_email, :client_phone, :date_debut, :date_fin, :statut, :montant)'
        );
        $stmt->execute([
            'voiture_id' => $data['voiture_id'],
            'client_nom' => $data['client_nom'],
            'client_email' => $data['client_email'] ?? '',
            'client_phone' => $data['client_phone'] ?? null,
            'date_debut' => $data['date_debut'],
            'date_fin' => $data['date_fin'],
            'statut' => 'en_attente',
            'montant' => $montant,
        ]);
        jsonResponse(['message' => 'Demande de reservation envoyee'], 201);
    }

    if ($method === 'GET' && str_ends_with($path, '/reservations')) {
        $admin = requireAuth($pdo);
        requireAdminRole($admin);

        $stmt = $pdo->prepare(
            'SELECT
                r.*,
                v.nom AS voiture_nom,
                v.marque,
                v.modele,
                v.image,
                v.prix_jour,
                a.email AS admin_email
             FROM reservations r
             INNER JOIN voitures v ON v.id = r.voiture_id
             INNER JOIN admins a ON a.id = v.admin_id
             WHERE v.admin_id = :admin_id
             ORDER BY
                CASE
                    WHEN r.statut = "en_attente" THEN 0
                    WHEN r.statut = "validee" THEN 1
                    ELSE 2
                END,
                r.id DESC'
        );
        $stmt->execute(['admin_id' => $admin['id']]);
        $reservations = $stmt->fetchAll();
        foreach ($reservations as &$reservation) {
            $reservation['image'] = normalizeImageUrl($reservation['image'] ?? null);
        }
        jsonResponse(['data' => $reservations]);
    }

    if ($method === 'PUT' && preg_match('#/reservations/(\d+)/status$#', $path, $m)) {
        $admin = requireAuth($pdo);
        requireAdminRole($admin);
        $data = getRequestData();
        $status = $data['status'] ?? '';
        if (!in_array($status, ['validee', 'annulee'], true)) {
            jsonResponse(['message' => 'Statut de reservation invalide'], 422);
        }

        $stmt = $pdo->prepare(
            'SELECT r.id, r.voiture_id, r.statut, v.admin_id
             FROM reservations r
             INNER JOIN voitures v ON v.id = r.voiture_id
             WHERE r.id = :id'
        );
        $stmt->execute(['id' => $m[1]]);
        $reservation = $stmt->fetch();
        if (!$reservation || (int) $reservation['admin_id'] !== (int) $admin['id']) {
            jsonResponse(['message' => 'Reservation introuvable'], 404);
        }

        $pdo->prepare('UPDATE reservations SET statut = :statut WHERE id = :id')
            ->execute(['statut' => $status, 'id' => $m[1]]);

        if ($status === 'validee') {
            $pdo->prepare("UPDATE voitures SET statut = 'indisponible' WHERE id = :id")
                ->execute(['id' => $reservation['voiture_id']]);
        }

        if ($status === 'annulee') {
            $pendingCountStmt = $pdo->prepare("SELECT COUNT(*) FROM reservations WHERE voiture_id = :voiture_id AND statut = 'validee'");
            $pendingCountStmt->execute(['voiture_id' => $reservation['voiture_id']]);
            $validatedCount = (int) $pendingCountStmt->fetchColumn();
            if ($validatedCount === 0) {
                $pdo->prepare("UPDATE voitures SET statut = 'disponible' WHERE id = :id AND statut = 'indisponible'")
                    ->execute(['id' => $reservation['voiture_id']]);
            }
        }

        jsonResponse(['message' => $status === 'validee' ? 'Reservation confirmee' : 'Reservation annulee']);
    }

    if ($method === 'GET' && str_ends_with($path, '/stats')) {
        $admin = requireAuth($pdo);

        if (($admin['role'] ?? '') === 'super_admin') {
            $stats = [
                'total_admins' => $pdo->query("SELECT COUNT(*) FROM admins WHERE role = 'admin'")->fetchColumn(),
                'admins_actifs' => $pdo->query("SELECT COUNT(*) FROM admins WHERE role = 'admin' AND status = 'active'")->fetchColumn(),
                'admins_bloques' => $pdo->query("SELECT COUNT(*) FROM admins WHERE role = 'admin' AND status = 'blocked'")->fetchColumn(),
                'notifications_envoyees' => $pdo->query('SELECT COUNT(*) FROM notifications')->fetchColumn(),
            ];
            jsonResponse(['data' => $stats]);
        }

        requireAdminRole($admin);
        $adminId = (int) $admin['id'];
        $stats = [
            'total_voitures' => $pdo->prepare('SELECT COUNT(*) FROM voitures WHERE admin_id = :admin_id'),
            'disponibles' => $pdo->prepare("SELECT COUNT(*) FROM voitures WHERE admin_id = :admin_id AND statut='disponible'"),
            'louees' => $pdo->prepare("SELECT COUNT(*) FROM voitures WHERE admin_id = :admin_id AND statut='louee'"),
            'indisponibles' => $pdo->prepare("SELECT COUNT(*) FROM voitures WHERE admin_id = :admin_id AND statut='indisponible'"),
        ];

        $result = [];
        foreach ($stats as $key => $stmt) {
            $stmt->execute(['admin_id' => $adminId]);
            $result[$key] = $stmt->fetchColumn();
        }

        $reservationStmt = $pdo->prepare(
            'SELECT COUNT(*) FROM reservations r
             INNER JOIN voitures v ON v.id = r.voiture_id
             WHERE v.admin_id = :admin_id'
        );
        $reservationStmt->execute(['admin_id' => $adminId]);
        $result['total_reservations'] = $reservationStmt->fetchColumn();

        $pendingReservationStmt = $pdo->prepare(
            "SELECT COUNT(*) FROM reservations r
             INNER JOIN voitures v ON v.id = r.voiture_id
             WHERE v.admin_id = :admin_id AND r.statut = 'en_attente'"
        );
        $pendingReservationStmt->execute(['admin_id' => $adminId]);
        $result['reservations_en_attente'] = $pendingReservationStmt->fetchColumn();

        $revenuStmt = $pdo->prepare(
            "SELECT COALESCE(SUM(r.montant),0) FROM reservations r
             INNER JOIN voitures v ON v.id = r.voiture_id
             WHERE v.admin_id = :admin_id AND r.statut='validee'"
        );
        $revenuStmt->execute(['admin_id' => $adminId]);
        $result['revenu_total'] = $revenuStmt->fetchColumn();

        $notifStmt = $pdo->prepare('SELECT COUNT(*) FROM notifications WHERE admin_id = :admin_id AND is_read = 0');
        $notifStmt->execute(['admin_id' => $adminId]);
        $result['notifications_non_lues'] = $notifStmt->fetchColumn();

        jsonResponse(['data' => $result]);
    }

    if ($method === 'GET' && str_ends_with($path, '/admins')) {
        $admin = requireAuth($pdo);
        requireSuperAdmin($admin);

        $stmt = $pdo->query(
            "SELECT
                a.id,
                a.nom,
                a.email,
                a.status,
                a.date_creation,
                COUNT(DISTINCT v.id) AS total_voitures,
                COUNT(DISTINCT CASE WHEN v.statut = 'disponible' THEN v.id END) AS disponibles,
                COUNT(DISTINCT CASE WHEN v.statut = 'louee' THEN v.id END) AS louees,
                COUNT(DISTINCT CASE WHEN v.statut = 'indisponible' THEN v.id END) AS indisponibles,
                COUNT(DISTINCT n.id) AS total_notifications
             FROM admins a
             LEFT JOIN voitures v ON v.admin_id = a.id
             LEFT JOIN notifications n ON n.admin_id = a.id
             WHERE a.role = 'admin'
             GROUP BY a.id, a.nom, a.email, a.status, a.date_creation
             ORDER BY a.date_creation DESC"
        );
        jsonResponse(['data' => $stmt->fetchAll()]);
    }

    if ($method === 'PUT' && preg_match('#/admins/(\d+)/status$#', $path, $m)) {
        $superAdmin = requireAuth($pdo);
        requireSuperAdmin($superAdmin);
        $data = getRequestData();
        $status = $data['status'] ?? '';
        if (!in_array($status, ['active', 'blocked'], true)) {
            jsonResponse(['message' => 'Statut invalide'], 422);
        }

        $target = $pdo->prepare("SELECT id FROM admins WHERE id = :id AND role = 'admin'");
        $target->execute(['id' => $m[1]]);
        if (!$target->fetchColumn()) {
            jsonResponse(['message' => 'Admin introuvable'], 404);
        }

        $pdo->prepare('UPDATE admins SET status = :status, api_token = CASE WHEN :status = "blocked" THEN NULL ELSE api_token END WHERE id = :id')
            ->execute(['status' => $status, 'id' => $m[1]]);
        jsonResponse(['message' => $status === 'blocked' ? 'Admin bloque' : 'Admin reactive']);
    }

    if ($method === 'POST' && preg_match('#/admins/(\d+)/notifications$#', $path, $m)) {
        $superAdmin = requireAuth($pdo);
        requireSuperAdmin($superAdmin);
        $data = getRequestData();
        if (empty($data['title']) || empty($data['message'])) {
            jsonResponse(['message' => 'Titre et message requis'], 422);
        }

        $target = $pdo->prepare("SELECT id FROM admins WHERE id = :id AND role = 'admin'");
        $target->execute(['id' => $m[1]]);
        if (!$target->fetchColumn()) {
            jsonResponse(['message' => 'Admin introuvable'], 404);
        }

        $stmt = $pdo->prepare('INSERT INTO notifications (admin_id, title, message) VALUES (:admin_id, :title, :message)');
        $stmt->execute([
            'admin_id' => $m[1],
            'title' => $data['title'],
            'message' => $data['message'],
        ]);
        jsonResponse(['message' => 'Notification envoyee'], 201);
    }

    if ($method === 'GET' && str_ends_with($path, '/notifications')) {
        $admin = requireAuth($pdo);
        $stmt = $pdo->prepare('SELECT id, title, message, is_read, date_creation FROM notifications WHERE admin_id = :admin_id ORDER BY id DESC');
        $stmt->execute(['admin_id' => $admin['id']]);
        jsonResponse(['data' => $stmt->fetchAll()]);
    }

    if ($method === 'PUT' && preg_match('#/notifications/(\d+)/read$#', $path, $m)) {
        $admin = requireAuth($pdo);
        $stmt = $pdo->prepare('UPDATE notifications SET is_read = 1 WHERE id = :id AND admin_id = :admin_id');
        $stmt->execute(['id' => $m[1], 'admin_id' => $admin['id']]);
        jsonResponse(['message' => 'Notification marquee comme lue']);
    }

    if ($method === 'GET' && str_ends_with($path, '/contacts')) {
        $admin = requireAuth($pdo);
        requireSuperAdmin($admin);
        $stmt = $pdo->query('SELECT * FROM contacts ORDER BY id DESC');
        jsonResponse(['data' => $stmt->fetchAll()]);
    }

    if ($method === 'POST' && str_ends_with($path, '/contacts')) {
        $data = getRequestData();
        $pdo->prepare('INSERT INTO contacts (nom, email, message) VALUES (:nom, :email, :message)')
            ->execute(['nom' => $data['nom'] ?? '', 'email' => $data['email'] ?? '', 'message' => $data['message'] ?? '']);
        jsonResponse(['message' => 'Message enregistre'], 201);
    }

    jsonResponse(['message' => 'Route introuvable'], 404);
} catch (Throwable $e) {
    jsonResponse(['message' => 'Erreur serveur', 'error' => $e->getMessage()], 500);
}
