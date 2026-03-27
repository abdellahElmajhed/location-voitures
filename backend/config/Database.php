<?php
class Database
{
    private PDO $pdo;

    public function __construct(array $config)
    {
        $dsn = "mysql:host={$config['db_host']};dbname={$config['db_name']};charset=utf8mb4";
        $this->pdo = new PDO($dsn, $config['db_user'], $config['db_pass'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
        $this->bootstrapSchema();
    }

    public function getConnection(): PDO
    {
        return $this->pdo;
    }

    private function bootstrapSchema(): void
    {
        $roleColumn = $this->pdo->query("SHOW COLUMNS FROM admins LIKE 'role'")->fetch();
        if (!$roleColumn) {
            $this->pdo->exec("ALTER TABLE admins ADD COLUMN role ENUM('super_admin', 'admin') NOT NULL DEFAULT 'admin' AFTER mot_de_passe");
        }

        $statusColumn = $this->pdo->query("SHOW COLUMNS FROM admins LIKE 'status'")->fetch();
        if (!$statusColumn) {
            $this->pdo->exec("ALTER TABLE admins ADD COLUMN status ENUM('active', 'blocked') NOT NULL DEFAULT 'active' AFTER role");
        }

        $notificationsTable = $this->pdo->query("SHOW TABLES LIKE 'notifications'")->fetch();
        if (!$notificationsTable) {
            $this->pdo->exec(
                "CREATE TABLE notifications (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    admin_id INT NOT NULL,
                    title VARCHAR(190) NOT NULL,
                    message TEXT NOT NULL,
                    is_read TINYINT(1) NOT NULL DEFAULT 0,
                    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    CONSTRAINT fk_notifications_admin FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
                )"
            );
        }

        $phoneColumn = $this->pdo->query("SHOW COLUMNS FROM reservations LIKE 'client_phone'")->fetch();
        if (!$phoneColumn) {
            $this->pdo->exec("ALTER TABLE reservations ADD COLUMN client_phone VARCHAR(40) NULL AFTER client_email");
        }

        $superAdminCount = (int) $this->pdo
            ->query("SELECT COUNT(*) FROM admins WHERE role = 'super_admin'")
            ->fetchColumn();

        if ($superAdminCount === 0) {
            $firstAdminId = $this->pdo
                ->query('SELECT id FROM admins ORDER BY id ASC LIMIT 1')
                ->fetchColumn();

            if ($firstAdminId) {
                $stmt = $this->pdo->prepare("UPDATE admins SET role = 'super_admin' WHERE id = :id");
                $stmt->execute(['id' => $firstAdminId]);
            }
        }
    }
}
