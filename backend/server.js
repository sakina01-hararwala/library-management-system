
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();

app.use(cors());
app.use(express.json());

// =========================
// MYSQL CONNECTION
// =========================

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// =========================
// JWT SECRET
// =========================

const JWT_SECRET = process.env.JWT_SECRET;

// =========================
// TEST DATABASE
// =========================

// =========================
// TEST DATABASE
// =========================

app.get("/api/test-db", async (req, res) => {
    try {
        const [rows] = await db.query("SELECT 1");

        res.json({
            message: "Database connected successfully"
        });

    } catch (error) {
        console.error("DATABASE ERROR:", error);

        res.status(500).json({
            message: "Database connection failed",
            error: error.message
        });
    }
});

// =========================
// HOME
// =========================

app.get("/", (req, res) => {
    res.send("Library Management Backend is running");
});

// =========================
// JWT MIDDLEWARE
// =========================

function verifyToken(req, res, next) {

    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            message: "Access token required"
        });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Invalid token"
        });
    }

    try {

        const decoded = jwt.verify(
            token,
            JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired token"
        });

    }
}

// =========================
// ADMIN MIDDLEWARE
// =========================

function verifyAdmin(req, res, next) {

    if (!req.user || req.user.role !== "admin") {

        return res.status(403).json({
            message: "Admin access required"
        });

    }

    next();
}

// =========================
// BOOKS
// =========================

// GET BOOKS
app.get(
    "/api/books",
    verifyToken,
    async (req, res) => {

        try {

            const [rows] = await db.query(
                "SELECT * FROM books ORDER BY id DESC"
            );

            res.json(rows);

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message: "Failed to fetch books"
            });

        }

    }
);

// ADD BOOK
// Admin only
app.post(
    "/api/books",
    verifyToken,
    verifyAdmin,
    async (req, res) => {

        try {

            const {
                title,
                author,
                category
            } = req.body;

            if (
                !title ||
                !author ||
                !category
            ) {

                return res.status(400).json({
                    message: "All fields are required"
                });

            }

            await db.query(
                `INSERT INTO books
                (title, author, category, status)
                VALUES (?, ?, ?, 'Available')`,
                [
                    title,
                    author,
                    category
                ]
            );

            res.status(201).json({
                message: "Book added successfully"
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message: "Failed to add book"
            });

        }

    }
);

// DELETE BOOK
// Admin only
app.delete(
    "/api/books/:id",
    verifyToken,
    verifyAdmin,
    async (req, res) => {

        try {

            const { id } = req.params;

            await db.query(
                "DELETE FROM books WHERE id = ?",
                [id]
            );

            res.json({
                message: "Book deleted successfully"
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message: "Failed to delete book"
            });

        }

    }
);

// =========================
// MEMBERS
// =========================

// GET MEMBERS
// Admin only
app.get(
    "/api/members",
    verifyToken,
    verifyAdmin,
    async (req, res) => {

        try {

            const [rows] = await db.query(
                "SELECT * FROM members ORDER BY id DESC"
            );

            res.json(rows);

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message: "Failed to fetch members"
            });

        }

    }
);

// ADD MEMBER
// Admin only
app.post(
    "/api/members",
    verifyToken,
    verifyAdmin,
    async (req, res) => {

        try {

            const {
                name,
                email,
                phone
            } = req.body;

            if (
                !name ||
                !email ||
                !phone
            ) {

                return res.status(400).json({
                    message: "All fields are required"
                });

            }

            await db.query(
                `INSERT INTO members
                (name, email, phone)
                VALUES (?, ?, ?)`,
                [
                    name,
                    email,
                    phone
                ]
            );

            res.status(201).json({
                message: "Member added successfully"
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message: "Failed to add member"
            });

        }

    }
);

// DELETE MEMBER
// Admin only
app.delete(
    "/api/members/:id",
    verifyToken,
    verifyAdmin,
    async (req, res) => {

        try {

            const { id } = req.params;

            await db.query(
                "DELETE FROM members WHERE id = ?",
                [id]
            );

            res.json({
                message: "Member deleted successfully"
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message: "Failed to delete member"
            });

        }

    }
);

// =========================
// TRANSACTIONS
// =========================

// GET TRANSACTIONS
// Admin only
app.get(
    "/api/transactions",
    verifyToken,
    verifyAdmin,
    async (req, res) => {

        try {

            const [rows] = await db.query(
                `SELECT
                    transactions.id,
                    transactions.date,
                    transactions.status,
                    books.title AS book_title,
                    members.name AS member_name
                 FROM transactions
                 JOIN books
                    ON transactions.book_id = books.id
                 JOIN members
                    ON transactions.member_id = members.id
                 ORDER BY transactions.id DESC`
            );

            res.json(rows);

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message: "Failed to fetch transactions"
            });

        }

    }
);

// ISSUE BOOK
// Admin only
app.post(
    "/api/transactions",
    verifyToken,
    verifyAdmin,
    async (req, res) => {

        try {

            const {
                book_id,
                member_id
            } = req.body;

            if (!book_id || !member_id) {

                return res.status(400).json({
                    message: "Book and member are required"
                });

            }

            // Check book
            const [books] = await db.query(
                "SELECT status FROM books WHERE id = ?",
                [book_id]
            );

            if (books.length === 0) {

                return res.status(404).json({
                    message: "Book not found"
                });

            }

            if (books[0].status !== "Available") {

                return res.status(400).json({
                    message: "Book is already issued"
                });

            }

            // Check member
            const [members] = await db.query(
                "SELECT id FROM members WHERE id = ?",
                [member_id]
            );

            if (members.length === 0) {

                return res.status(404).json({
                    message: "Member not found"
                });

            }

            // Get current date in India
            const now = new Date();

            const indiaTime = new Date(
                now.toLocaleString("en-US", {
                    timeZone: "Asia/Kolkata"
                })
            );

            const year = indiaTime.getFullYear();

            const month = String(
                indiaTime.getMonth() + 1
            ).padStart(2, "0");

            const day = String(
                indiaTime.getDate()
            ).padStart(2, "0");

            const today =
                `${year}-${month}-${day}`;

            // Insert transaction
            await db.query(
                `INSERT INTO transactions
                (book_id, member_id, date, status)
                VALUES (?, ?, ?, 'Issued')`,
                [
                    book_id,
                    member_id,
                    today
                ]
            );

            // Update book status
            await db.query(
                `UPDATE books
                 SET status = 'Issued'
                 WHERE id = ?`,
                [book_id]
            );

            res.status(201).json({
                message: "Book issued successfully"
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message: "Failed to issue book"
            });

        }

    }
);

// RETURN BOOK
// Admin only
app.put(
    "/api/transactions/:id/return",
    verifyToken,
    verifyAdmin,
    async (req, res) => {

        try {

            const { id } = req.params;

            const [transactions] = await db.query(
                `SELECT book_id, status
                 FROM transactions
                 WHERE id = ?`,
                [id]
            );

            if (transactions.length === 0) {

                return res.status(404).json({
                    message: "Transaction not found"
                });

            }

            if (
                transactions[0].status === "Returned"
            ) {

                return res.status(400).json({
                    message: "Book already returned"
                });

            }

            const bookId =
                transactions[0].book_id;

            // Update transaction
            await db.query(
                `UPDATE transactions
                 SET status = 'Returned'
                 WHERE id = ?`,
                [id]
            );

            // Make book available
            await db.query(
                `UPDATE books
                 SET status = 'Available'
                 WHERE id = ?`,
                [bookId]
            );

            res.json({
                message: "Book returned successfully"
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message: "Failed to return book"
            });

        }

    }
);

// =========================
// USER REGISTRATION
// =========================

app.post(
    "/api/register",
    async (req, res) => {

        try {

            const {
                name,
                email,
                phone,
                password
            } = req.body;

            if (
                !name ||
                !email ||
                !phone ||
                !password
            ) {

                return res.status(400).json({
                    message: "All fields are required"
                });

            }

            const [existingUsers] =
                await db.query(
                    "SELECT id FROM users WHERE email = ?",
                    [email]
                );

            if (existingUsers.length > 0) {

                return res.status(400).json({
                    message: "Email already registered"
                });

            }

            const hashedPassword =
                await bcrypt.hash(
                    password,
                    10
                );

            await db.query(
                `INSERT INTO users
                (name, email, phone, password, role)
                VALUES (?, ?, ?, ?, 'user')`,
                [
                    name,
                    email,
                    phone,
                    hashedPassword
                ]
            );

            res.status(201).json({
                message: "Registration successful"
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message: "Registration failed"
            });

        }

    }
);

// =========================
// LOGIN
// =========================

app.post(
    "/api/login",
    async (req, res) => {

        try {

            const {
                email,
                password
            } = req.body;

            if (
                !email ||
                !password
            ) {

                return res.status(400).json({
                    message: "Email and password are required"
                });

            }

            const [users] = await db.query(
                "SELECT * FROM users WHERE email = ?",
                [email]
            );

            if (users.length === 0) {

                return res.status(401).json({
                    message: "Invalid email or password"
                });

            }

            const user = users[0];

            const passwordMatch =
                await bcrypt.compare(
                    password,
                    user.password
                );

            if (!passwordMatch) {

                return res.status(401).json({
                    message: "Invalid email or password"
                });

            }

            const token = jwt.sign(
                {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                },
                JWT_SECRET,
                {
                    expiresIn: "2h"
                }
            );

            res.json({
                message: "Login successful",
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message: "Login failed"
            });

        }

    }
);

// =========================
// START SERVER
// =========================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

