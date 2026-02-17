-- Create the database if it doesn't exist
CREATE DATABASE IF NOT EXISTS dms;
USE dms;

-- Create Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') NOT NULL DEFAULT 'user'

);

-- Create Documents table
CREATE TABLE IF NOT EXISTS documents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    content TEXT NOT NULL,
    owner_id INT,
    FOREIGN KEY (owner_id) REFERENCES users(id)
);

-- Insert Sample Users
-- Passwords are stored in plain text for this vulnerable demo as implied by "userA/pass123" request
INSERT INTO users (username, password, role) VALUES
('userA', 'pass123', 'user'),
('userB', 'pass123', 'user'),
('admin', 'admin123', 'admin');

-- Insert Sample Documents
INSERT INTO documents (title, content, owner_id) VALUES
('UserA Private Doc', 'This is a private document belonging to UserA. It contains sensitive personal information.', 1),
('UserB Private Doc', 'This is a private document belonging to UserB. UserA should NOT be able to see this.', 2),
('DB Credentials', 'DB USER=root DB PASS=\nAdmin access only.', 3);
