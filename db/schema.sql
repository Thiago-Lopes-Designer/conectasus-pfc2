CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(180) NOT NULL,
  role ENUM('patient','admin') NOT NULL DEFAULT 'patient'
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash CHAR(64) PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  expires_at DATETIME NOT NULL,
  INDEX (expires_at),
  FOREIGN KEY (user_id) REFERENCES users(id)
);
CREATE TABLE IF NOT EXISTS specialties (
  id INT UNSIGNED PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description VARCHAR(180) NOT NULL,
  professional_name VARCHAR(100) NOT NULL DEFAULT 'Equipe demonstrativa'
);
CREATE TABLE IF NOT EXISTS units (
  id INT UNSIGNED PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  address VARCHAR(160) NOT NULL
);
CREATE TABLE IF NOT EXISTS slots (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  specialty_id INT UNSIGNED NOT NULL,
  unit_id INT UNSIGNED NOT NULL,
  starts_at DATETIME NOT NULL,
  UNIQUE (specialty_id, unit_id, starts_at),
  FOREIGN KEY (specialty_id) REFERENCES specialties(id),
  FOREIGN KEY (unit_id) REFERENCES units(id)
);
CREATE TABLE IF NOT EXISTS appointments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  patient_id INT UNSIGNED NOT NULL,
  slot_id INT UNSIGNED NOT NULL,
  status ENUM('scheduled','confirmed','in_progress','completed','cancelled') NOT NULL,
  visit_type ENUM('first','return','referral') NOT NULL DEFAULT 'first',
  first_visit BOOLEAN NOT NULL DEFAULT TRUE,
  occupied_slot INT UNSIGNED GENERATED ALWAYS AS
    (CASE WHEN status <> 'cancelled' THEN slot_id ELSE NULL END) STORED UNIQUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES users(id),
  FOREIGN KEY (slot_id) REFERENCES slots(id)
);
CREATE TABLE IF NOT EXISTS appointment_history (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  appointment_id INT UNSIGNED NOT NULL,
  actor_id INT UNSIGNED NOT NULL,
  status ENUM('scheduled','confirmed','in_progress','completed','cancelled') NOT NULL,
  changed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (appointment_id) REFERENCES appointments(id),
  FOREIGN KEY (actor_id) REFERENCES users(id)
);
