CREATE DATABASE IF NOT EXISTS csit_issues CHARACTER SET utf8mb4;
USE csit_issues;
CREATE TABLE IF NOT EXISTS issues (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 title VARCHAR(120) NOT NULL,
 description TEXT NOT NULL,
 priority ENUM('Low','Medium','High') NOT NULL DEFAULT 'Medium',
 status ENUM('Open','In progress','Resolved') NOT NULL DEFAULT 'Open',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 INDEX ix_status_priority (status,priority)
);
