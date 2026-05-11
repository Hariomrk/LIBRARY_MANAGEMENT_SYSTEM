CREATE DATABASE IF NOT EXISTS smart_library;
USE smart_library;

CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    rfid_uid VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS books (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    status ENUM('Available', 'Reserved', 'Issued') DEFAULT 'Available'
);

CREATE TABLE IF NOT EXISTS reservations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT,
    book_id INT,
    reservation_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    issue_date DATETIME NULL,
    status ENUM('Reserved', 'Issued', 'Returned', 'Cancelled') DEFAULT 'Reserved',
    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (book_id) REFERENCES books(id)
);

CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL
);

-- Insert sample admin
INSERT INTO admins (username, password) VALUES ('admin', 'admin123') ON DUPLICATE KEY UPDATE username='admin';

-- Insert sample books
INSERT INTO books (title, author, category, status) VALUES 
('Introduction to Algorithms', 'Thomas H. Cormen', 'Computer Science', 'Available'),
('Clean Code', 'Robert C. Martin', 'Software Engineering', 'Available'),
('The Pragmatic Programmer', 'Andrew Hunt', 'Programming', 'Available');
