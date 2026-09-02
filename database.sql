-- ============================================
-- LIBRARY MANAGEMENT SYSTEM DATABASE
-- ============================================

CREATE DATABASE IF NOT EXISTS library_management;

USE library_management;


-- ============================================
-- BOOKS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS books (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    status VARCHAR(20) DEFAULT 'Available'
);


-- ============================================
-- MEMBERS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS members (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL
);


-- ============================================
-- USERS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user'
);


-- ============================================
-- TRANSACTIONS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    book_id INT NOT NULL,
    member_id INT NOT NULL,
    date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'Issued',

    FOREIGN KEY (book_id)
        REFERENCES books(id),

    FOREIGN KEY (member_id)
        REFERENCES members(id)
);


-- ============================================
-- SAMPLE ADMIN
-- ============================================

INSERT IGNORE INTO users
(name, email, phone, password, role)
VALUES
(
    'Admin',
    'admin@gmail.com',
    '0000000000',
    '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'admin'
);


-- ============================================
-- SAMPLE MEMBER
-- ============================================

INSERT IGNORE INTO members
(name, email, phone)
VALUES
(
    'Sakina',
    'sakina@example.com',
    '9876543210'
);


-- ============================================
-- SAMPLE BOOK
-- ============================================

INSERT IGNORE INTO books
(title, author, category, status)
VALUES
(
    'Java Programming',
    'James Gosling',
    'Programming',
    'Available'
);
-- ============================================
-- SAMPLE MEMBERS
-- ============================================

INSERT IGNORE INTO members
(name, email, phone)
VALUES
('Sakina', 'sakina@example.com', '9876543210'),
('Ayesha Khan', 'ayesha@example.com', '9876543211'),
('Rahul Sharma', 'rahul@example.com', '9876543212'),
('Meera Patel', 'meera@example.com', '9876543213'),
('Arjun Kumar', 'arjun@example.com', '9876543214');


-- ============================================
-- SAMPLE BOOKS
-- ============================================

INSERT IGNORE INTO books
(title, author, category, status)
VALUES
('Java Programming', 'James Gosling', 'Programming', 'Available'),
('Clean Code', 'Robert C. Martin', 'Programming', 'Available'),
('The Pragmatic Programmer', 'Andrew Hunt', 'Programming', 'Available'),
('Database System Concepts', 'Abraham Silberschatz', 'Database', 'Available'),
('Computer Networks', 'Andrew S. Tanenbaum', 'Networking', 'Available'),
('Operating System Concepts', 'Abraham Silberschatz', 'Operating Systems', 'Available'),
('Artificial Intelligence', 'Stuart Russell', 'AI', 'Available'),
('Python Crash Course', 'Eric Matthes', 'Programming', 'Available'),
('Data Structures and Algorithms', 'Narasimha Karumanchi', 'DSA', 'Available'),
('Web Development Basics', 'Jon Duckett', 'Web Development', 'Available');
-- ============================================
-- SAMPLE ADMIN
-- ============================================

INSERT IGNORE INTO users
(name, email, phone, password, role)
VALUES
(
    'Admin',
    'admin@gmail.com',
    '0000000000',
    '$2b$10$VGoCmveXHEeuCT9y0G3N..KRcK8gRBiyCI9Yvlb7F4D/A0NfrJc56',
    'admin'
);