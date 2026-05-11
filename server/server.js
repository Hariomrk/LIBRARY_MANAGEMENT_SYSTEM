const express = require('express');
const cors = require('cors');
const path = require('path');
const mysql = require('mysql2');
const session = require('express-session');

const app = express();
const PORT = 3005;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));

// Database Connection
const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'smart_library',
    port: process.env.DB_PORT || 3306
});

db.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL database: ' + err.stack);
        return;
    }
    console.log('Connected to MySQL database as ID ' + db.threadId);
});

// API Routes

// 1. Authentication

// Student Registration
app.post('/api/register', (req, res) => {
    const { name, email, password, rfid_uid } = req.body;
    const query = 'INSERT INTO students (name, email, password, rfid_uid) VALUES (?, ?, ?, ?)';
    db.query(query, [name, email, password, rfid_uid], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ status: 'error', message: 'Registration failed' });
        }
        res.json({ status: 'success', message: 'Registration successful' });
    });
});

// Student Login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const query = 'SELECT * FROM students WHERE email = ? AND password = ?';
    db.query(query, [email, password], (err, results) => {
        if (err) {
            return res.status(500).json({ status: 'error', message: 'Database error' });
        }
        if (results.length > 0) {
            res.json({ status: 'success', student: results[0] });
        } else {
            res.json({ status: 'failed', message: 'Invalid credentials' });
        }
    });
});

// Admin Login
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    const query = 'SELECT * FROM admins WHERE username = ? AND password = ?';
    db.query(query, [username, password], (err, results) => {
        if (err) {
            return res.status(500).json({ status: 'error', message: 'Database error' });
        }
        if (results.length > 0) {
            res.json({ status: 'success', admin: results[0] });
        } else {
            res.json({ status: 'failed', message: 'Invalid credentials' });
        }
    });
});

// 2. Books API
app.get('/api/books', (req, res) => {
    const query = 'SELECT * FROM books';
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ status: 'error', message: err.message });
        res.json({ status: 'success', data: results });
    });
});

// Add Book (Admin)
app.post('/api/books', (req, res) => {
    const { title, author, category } = req.body;
    const query = 'INSERT INTO books (title, author, category, status) VALUES (?, ?, ?, "Available")';
    db.query(query, [title, author, category], (err, result) => {
        if (err) return res.status(500).json({ status: 'error', message: err.message });
        res.json({ status: 'success', message: 'Book added successfully' });
    });
});

// Reserve Book
app.post('/api/reserve', (req, res) => {
    const { student_id, book_id } = req.body;
    
    // Check if book is available
    db.query('SELECT status FROM books WHERE id = ?', [book_id], (err, results) => {
        if (err || results.length === 0) return res.status(404).json({ status: 'error', message: 'Book not found' });
        if (results[0].status !== 'Available') return res.status(400).json({ status: 'failed', message: 'Book is not available' });

        // Update book status and add reservation
        db.beginTransaction(err => {
            if (err) return res.status(500).json({ status: 'error', message: 'Transaction failed' });

            db.query('UPDATE books SET status = "Reserved" WHERE id = ?', [book_id], (err) => {
                if (err) return db.rollback(() => res.status(500).json({ status: 'error', message: 'Update failed' }));

                db.query('INSERT INTO reservations (student_id, book_id, status) VALUES (?, ?, "Reserved")', [student_id, book_id], (err) => {
                    if (err) return db.rollback(() => res.status(500).json({ status: 'error', message: 'Insert failed' }));

                    db.commit(err => {
                        if (err) return db.rollback(() => res.status(500).json({ status: 'error', message: 'Commit failed' }));
                        res.json({ status: 'success', message: 'Book reserved successfully' });
                    });
                });
            });
        });
    });
});

// My Reservations
app.get('/api/reservations/:student_id', (req, res) => {
    const student_id = req.params.student_id;
    const query = `
        SELECT r.id, b.title, b.author, r.reservation_date, r.issue_date, r.status 
        FROM reservations r 
        JOIN books b ON r.book_id = b.id 
        WHERE r.student_id = ?
    `;
    db.query(query, [student_id], (err, results) => {
        if (err) return res.status(500).json({ status: 'error', message: err.message });
        res.json({ status: 'success', data: results });
    });
});

// Admin get all reservations
app.get('/api/admin/reservations', (req, res) => {
    const query = `
        SELECT r.id, s.name as student_name, b.title as book_title, r.reservation_date, r.issue_date, r.status 
        FROM reservations r 
        JOIN students s ON r.student_id = s.id
        JOIN books b ON r.book_id = b.id
    `;
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ status: 'error', message: err.message });
        res.json({ status: 'success', data: results });
    });
});

// RFID Issue Process (Hardware Integration)
app.post('/api/rfid-issue', (req, res) => {
    const { rfid_uid } = req.body;
    
    // Find student
    db.query('SELECT id FROM students WHERE rfid_uid = ?', [rfid_uid], (err, students) => {
        if (err) return res.status(500).json({ status: 'error', message: 'Database error' });
        if (students.length === 0) return res.json({ status: 'failed', message: 'Student not found with this RFID' });
        
        const student_id = students[0].id;
        
        // Find active reservation
        db.query('SELECT id, book_id FROM reservations WHERE student_id = ? AND status = "Reserved"', [student_id], (err, reservations) => {
            if (err) return res.status(500).json({ status: 'error', message: 'Database error' });
            if (reservations.length === 0) return res.json({ status: 'failed', message: 'No reserved books found for this student' });
            
            const reservation_id = reservations[0].id;
            const book_id = reservations[0].book_id;
            
            db.beginTransaction(err => {
                if (err) return res.status(500).json({ status: 'error', message: 'Transaction error' });
                
                db.query('UPDATE reservations SET status = "Issued", issue_date = NOW() WHERE id = ?', [reservation_id], (err) => {
                    if (err) return db.rollback(() => res.status(500).json({ status: 'error', message: 'Update error' }));
                    
                    db.query('UPDATE books SET status = "Issued" WHERE id = ?', [book_id], (err) => {
                        if (err) return db.rollback(() => res.status(500).json({ status: 'error', message: 'Update error' }));
                        
                        db.commit(err => {
                            if (err) return db.rollback(() => res.status(500).json({ status: 'error', message: 'Commit error' }));
                            res.json({ status: 'success', message: 'Book issued successfully' });
                        });
                    });
                });
            });
        });
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
