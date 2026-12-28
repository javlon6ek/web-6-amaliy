CREATE DATABASE IF NOT EXISTS oltin_qaychi
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE oltin_qaychi;

CREATE TABLE kategoriyalar (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nomi VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE xizmatlar (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nomi VARCHAR(150) NOT NULL,
  kategoriya_id INT NOT NULL,
  narx DECIMAL(12, 2) NOT NULL,
  davomiylik INT NOT NULL DEFAULT 30,
  mavjud BOOLEAN NOT NULL DEFAULT TRUE,
  rasm VARCHAR(255) NOT NULL DEFAULT 'rasmlar/soch.svg',
  tavsif TEXT,
  yaratilgan DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_xizmatlar_kategoriya
    FOREIGN KEY (kategoriya_id) REFERENCES kategoriyalar(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
);

CREATE TABLE xizmat_teglari (
  id INT AUTO_INCREMENT PRIMARY KEY,
  xizmat_id INT NOT NULL,
  teg VARCHAR(50) NOT NULL,
  CONSTRAINT fk_teglar_xizmat
    FOREIGN KEY (xizmat_id) REFERENCES xizmatlar(id)
    ON DELETE CASCADE
);