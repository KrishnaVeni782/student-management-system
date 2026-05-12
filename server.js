// ─────────────────────────────────────────────
//  EduTrack – Student Management System
//  server.js  (Node.js + Express + MySQL backend)
// ─────────────────────────────────────────────

const express = require('express');
const mysql   = require('mysql2');
const cors    = require('cors');

const app  = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));   // serves index.html, style.css, app.js

// ── MySQL Connection ──────────────────────────
// ⚠️  CHANGE these values to match YOUR MySQL setup
const db = mysql.createConnection({
  host:     'localhost',
  user:     'root',           // your MySQL username
  password: 'Badgirlme@123',               // your MySQL password (leave '' if none)
  database: 'student_db'
});

db.connect(err => {
  if (err) { console.error('❌ MySQL connection failed:', err.message); process.exit(1); }
  console.log('✅ Connected to MySQL database.');
  createTable();
});

// ── Auto-create table if it doesn't exist ────
function createTable() {
  const sql = `
    CREATE TABLE IF NOT EXISTS students (
      id         INT AUTO_INCREMENT PRIMARY KEY,
      first_name VARCHAR(50)  NOT NULL,
      last_name  VARCHAR(50)  NOT NULL,
      email      VARCHAR(100) UNIQUE NOT NULL,
      phone      VARCHAR(20),
      course     VARCHAR(100),
      year       VARCHAR(20),
      grade      DECIMAL(4,2),
      dob        DATE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
  db.query(sql, err => {
    if (err) console.error('Table creation error:', err);
    else console.log('✅ students table ready.');
  });
}

// ═══════════════════════════════════════════════
//  ROUTES  (REST API)
// ═══════════════════════════════════════════════

// GET  /api/students        → fetch all students
// GET  /api/students/:id    → fetch single student
// GET  /api/students/search?q= → search
// POST /api/students        → add student
// PUT  /api/students/:id    → update student
// DELETE /api/students/:id  → delete student

// ── GET all ──────────────────────────────────
app.get('/api/students', (req, res) => {
  db.query('SELECT * FROM students ORDER BY id DESC', (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(rows);
  });
});

// ── GET search ────────────────────────────────
app.get('/api/students/search', (req, res) => {
  const q = `%${req.query.q || ''}%`;
  const sql = `SELECT * FROM students
               WHERE first_name LIKE ? OR last_name LIKE ?
                  OR email LIKE ? OR course LIKE ?
               ORDER BY id DESC`;
  db.query(sql, [q, q, q, q], (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(rows);
  });
});

// ── GET single ───────────────────────────────
app.get('/api/students/:id', (req, res) => {
  db.query('SELECT * FROM students WHERE id = ?', [req.params.id], (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    if (!rows.length) return res.status(404).json({ message: 'Student not found' });
    res.json(rows[0]);
  });
});

// ── POST add ─────────────────────────────────
app.post('/api/students', (req, res) => {
  const { first_name, last_name, email, phone, course, year, grade, dob } = req.body;
  if (!first_name || !last_name || !email)
    return res.status(400).json({ message: 'first_name, last_name and email are required.' });

  const sql = `INSERT INTO students (first_name,last_name,email,phone,course,year,grade,dob)
               VALUES (?,?,?,?,?,?,?,?)`;
  db.query(sql, [first_name, last_name, email, phone||null, course||null, year||null, grade||null, dob||null], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY')
        return res.status(409).json({ message: 'Email already exists.' });
      return res.status(500).json({ message: err.message });
    }
    res.status(201).json({ id: result.insertId, message: 'Student added!' });
  });
});

// ── PUT update ───────────────────────────────
app.put('/api/students/:id', (req, res) => {
  const { first_name, last_name, email, phone, course, year, grade } = req.body;
  const sql = `UPDATE students SET first_name=?,last_name=?,email=?,phone=?,course=?,year=?,grade=?
               WHERE id=?`;
  db.query(sql, [first_name,last_name,email,phone,course,year,grade||null,req.params.id], (err) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json({ message: 'Student updated!' });
  });
});

// ── DELETE ───────────────────────────────────
app.delete('/api/students/:id', (req, res) => {
  db.query('DELETE FROM students WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json({ message: 'Student deleted!' });
  });
});

// ── Start server ──────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Server running at http://localhost:${PORT}`);
  console.log(`   Open your browser and visit http://localhost:${PORT}\n`);
});
