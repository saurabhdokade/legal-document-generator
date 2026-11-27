CREATE DATABASE IF NOT EXISTS legal_document_db;
USE legal_document_db;

CREATE TABLE IF NOT EXISTS companies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company_name VARCHAR(255) NOT NULL,
  cin VARCHAR(21) NOT NULL UNIQUE,
  address TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS directors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company_id INT NOT NULL,
  director_name VARCHAR(255) NOT NULL,
  din VARCHAR(8) NOT NULL,
  CONSTRAINT fk_director_company FOREIGN KEY(company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company_id INT NOT NULL,
  document_type ENUM('Board Resolution','EGM Notice') NOT NULL,
  meeting_date DATE NOT NULL,
  meeting_time TIME NULL,
  meeting_venue TEXT NOT NULL,
  document_content LONGTEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_document_company FOREIGN KEY(company_id) REFERENCES companies(id) ON DELETE CASCADE
);
