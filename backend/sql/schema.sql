CREATE DATABASE IF NOT EXISTS locationtadla CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE locationtadla;

CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    mot_de_passe VARCHAR(255) NOT NULL,
    role ENUM('super_admin', 'admin') NOT NULL DEFAULT 'admin',
    status ENUM('active', 'blocked') NOT NULL DEFAULT 'active',
    api_token VARCHAR(128) NULL,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS voitures (
    id INT AUTO_INCREMENT PRIMARY KEY,
    admin_id INT NOT NULL,
    marque VARCHAR(80) NOT NULL,
    modele VARCHAR(80) NOT NULL,
    nom VARCHAR(120) NOT NULL,
    annee YEAR NOT NULL,
    prix_jour DECIMAL(10,2) NOT NULL,
    carburant ENUM('Essence', 'Diesel', 'Hybride', 'Electrique') NOT NULL,
    transmission ENUM('Manuelle', 'Automatique') NOT NULL,
    places TINYINT NOT NULL,
    description TEXT NULL,
    image VARCHAR(255) NULL,
    statut ENUM('disponible', 'indisponible', 'louee') DEFAULT 'disponible',
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_voitures_admin FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS reservations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    voiture_id INT NOT NULL,
    client_nom VARCHAR(120) NOT NULL,
    client_email VARCHAR(190) NOT NULL,
    client_phone VARCHAR(40) NULL,
    date_debut DATE NOT NULL,
    date_fin DATE NOT NULL,
    statut ENUM('en_attente', 'validee', 'annulee') DEFAULT 'en_attente',
    montant DECIMAL(10,2) DEFAULT 0,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_reservations_voiture FOREIGN KEY (voiture_id) REFERENCES voitures(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL,
    message TEXT NOT NULL,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    admin_id INT NOT NULL,
    title VARCHAR(190) NOT NULL,
    message TEXT NOT NULL,
    is_read TINYINT(1) NOT NULL DEFAULT 0,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notifications_admin FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
);
