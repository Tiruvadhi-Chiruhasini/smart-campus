const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// MySQL Pool Connection (Better for scalability)
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10
});

// --- API ROUTES ---

// 1. Fetch Stats for Dashboard (Trends)
app.get('/api/admin/stats', (req, res) => {
    const sql = `
        SELECT status, COUNT(*) as count 
        FROM complaints 
        GROUP BY status`;
    
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// 2. Role-Based Access: Get Complaints by User Role
// In a real app, 'role' would come from a JWT/Firebase token
app.get('/api/complaints', (req, res) => {
    const { role, userId } = req.query; 

    let sql = 'SELECT * FROM complaints';
    let params = [];

    if (role === 'student') {
        sql += ' WHERE student_id = ?';
        params.push(userId);
    }

    db.query(sql, params, (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// 3. Update Status (Admin Only Workflow)
app.patch('/api/complaints/:id', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    db.query(
        'UPDATE complaints SET status = ? WHERE id = ?',
        [status, id],
        (err, result) => {
            if (err) return res.status(500).json(err);
            res.json({ message: "Status updated successfully" });
        }
    );
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));