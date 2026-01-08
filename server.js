const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();

// ===== Middleware =====
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// ===== Database Configuration =====
const DB_CONFIG = {
    host: 'localhost',
    user: 'root',
    password: '',          // XAMPP default
    database: 'inventory_db'
};

let pool;

// ===== Initialize Database Connection =====
(async function initDB() {
    try {
        pool = await mysql.createPool(DB_CONFIG);
        console.log('✅ MySQL connected successfully');
    } catch (err) {
        console.error('❌ MySQL connection failed:', err);
    }
})();

// ===== LOGIN API =====
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;

    try {
        const [rows] = await pool.execute(
            'SELECT * FROM users WHERE username = ? AND password = ?',
            [username, password]
        );

        if (rows.length > 0) {
            res.json({ success: true });
        } else {
            res.json({ success: false });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false });
    }
});

// ===== INVENTORY APIs =====

// Get all inventory items
app.get('/api/items', async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT * FROM items');
        res.json(rows);
    } catch (err) {
        res.status(500).json([]);
    }
});

// Add new inventory item
app.post('/api/items', async (req, res) => {
    const {
        table_name,
        monitor,
        cpu,
        keyboard,
        mouse,
        headset_no,
        headset_condition
    } = req.body;

    try {
        await pool.execute(
            `INSERT INTO items 
            (table_name, monitor, cpu, keyboard, mouse, headset_no, headset_condition)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [table_name, monitor, cpu, keyboard, mouse, headset_no, headset_condition]
        );

        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false });
    }
});

// Delete inventory item
app.delete('/api/items/:id', async (req, res) => {
    try {
        await pool.execute('DELETE FROM items WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false });
    }
});

// ===== Start Server =====
app.listen(3000, () => {
    console.log('🚀 Server running at http://localhost:3000');
});
