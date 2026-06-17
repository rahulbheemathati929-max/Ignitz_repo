// server.js — Ignitz Solutions API (Employee Management + Staff Auth)
require("dotenv").config();
const express  = require("express");
const cors     = require("cors");
const bcrypt   = require("bcryptjs");
const jwt      = require("jsonwebtoken");
const db       = require("./db");
const verifyToken = require("./authMiddleware");
const { requireRole } = require("./authMiddleware");

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static("public")); // serves frontend files

// ════════════════════════════════════════════════
//  AUTH ROUTES  (public — no token required)
// ════════════════════════════════════════════════

// LOGIN
app.post("/api/auth/login", (req, res) => {
  const { user_id, password } = req.body;
  if (!user_id || !password) {
    return res.status(400).json({ error: "User ID and password are required" });
  }

  db.query("SELECT * FROM users WHERE user_id = ?", [user_id], async (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(401).json({ error: "Invalid User ID or password" });

    const user = results[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: "Invalid User ID or password" });

    const token = jwt.sign(
      { id: user.id, user_id: user.user_id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    res.json({
      token,
      user: { user_id: user.user_id, full_name: user.full_name, role: user.role },
    });
  });
});

// VERIFY TOKEN (used by frontend/app to check if still logged in)
app.get("/api/auth/verify", verifyToken, (req, res) => {
  res.json({ valid: true, user: req.user });
});

// ════════════════════════════════════════════════
//  EMPLOYEE ROUTES  (protected — token required)
// ════════════════════════════════════════════════

app.get("/api/employees", verifyToken, (req, res) => {
  const search = req.query.search ? `%${req.query.search}%` : "%";
  const sql = `
    SELECT * FROM employees
    WHERE name LIKE ? OR email LIKE ? OR department LIKE ? OR position LIKE ?
    ORDER BY id DESC
  `;
  db.query(sql, [search, search, search, search], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get("/api/employees/:id", verifyToken, (req, res) => {
  db.query("SELECT * FROM employees WHERE id = ?", [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: "Employee not found" });
    res.json(results[0]);
  });
});

app.post("/api/employees", verifyToken, requireRole(["Admin", "HR"]), (req, res) => {
  const { name, email, phone, department, position, salary, join_date, status } = req.body;
  if (!name || !email) return res.status(400).json({ error: "Name and Email are required" });

  const sql = `
    INSERT INTO employees (name, email, phone, department, position, salary, join_date, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;
  db.query(sql, [name, email, phone, department, position, salary, join_date, status || "Active"], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: "Employee added", id: result.insertId });
  });
});

app.put("/api/employees/:id", verifyToken, requireRole(["Admin", "HR"]), (req, res) => {
  const { name, email, phone, department, position, salary, join_date, status } = req.body;
  const sql = `
    UPDATE employees
    SET name=?, email=?, phone=?, department=?, position=?, salary=?, join_date=?, status=?
    WHERE id=?
  `;
  db.query(sql, [name, email, phone, department, position, salary, join_date, status, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Employee updated" });
  });
});

app.delete("/api/employees/:id", verifyToken, requireRole(["Admin"]), (req, res) => {
  db.query("DELETE FROM employees WHERE id = ?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Employee deleted" });
  });
});

app.get("/api/stats", verifyToken, (req, res) => {
  const queries = {
    total:       "SELECT COUNT(*) AS val FROM employees",
    active:      "SELECT COUNT(*) AS val FROM employees WHERE status='Active'",
    departments: "SELECT COUNT(DISTINCT department) AS val FROM employees",
    avgSalary:   "SELECT ROUND(AVG(salary),0) AS val FROM employees",
  };
  const results = {};
  const keys = Object.keys(queries);
  let done = 0;
  keys.forEach((key) => {
    db.query(queries[key], (err, rows) => {
      results[key] = err ? 0 : rows[0].val;
      if (++done === keys.length) res.json(results);
    });
  });
});

app.listen(PORT, () => {
  console.log(`\n🚀  Ignitz Solutions running at http://localhost:${PORT}\n`);
});
