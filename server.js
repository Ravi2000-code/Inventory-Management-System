const express = require("express");
const mysql = require("mysql2");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "inventory_db"
});

db.connect(() => console.log("✅ Database Connected"));

app.post("/login", (req, res) => {
    const { username, password } = req.body;
    db.query(
        "SELECT * FROM users WHERE username=? AND password=?",
        [username, password],
        (err, rows) => {
            if (rows.length > 0) res.json({ success: true });
            else res.json({ success: false });
        }
    );
});

app.get("/items", (req, res) => {
    db.query("SELECT * FROM items", (err, rows) => {
        res.json(rows);
    });
});

/* UPDATE ITEM */
app.put("/items/:id", (req, res) => {
    const { name, category, serial, description, status } = req.body;
    db.query(
        "UPDATE items SET name=?, category=?, serial=?, description=?, status=? WHERE id=?",
        [name, category, serial, description, status, req.params.id],
        () => res.json({ success: true })
    );
});

/* DELETE ITEM */
app.delete("/items/:id", (req, res) => {
    db.query(
        "DELETE FROM items WHERE id=?",
        [req.params.id],
        () => res.json({ success: true })
    );
});

app.post("/items", (req, res) => {
    const { name, category, serial, description, status } = req.body;
    db.query(
        "INSERT INTO items (name, category, serial, description, status) VALUES (?,?,?,?,?)",
        [name, category, serial, description, status],
        () => res.json({ success: true })
    );
});

app.listen(3000, () =>
    console.log("🚀 http://localhost:3000/login.html")
);
