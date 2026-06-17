// createUser.js — Run this from the terminal to add a new staff login.
// Usage:  node createUser.js
// It will ask for User ID, Password, Full Name, and Role, then save
// the password as a secure bcrypt hash in the database.

require("dotenv").config();
const readline = require("readline");
const bcrypt   = require("bcryptjs");
const db       = require("./db");

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise((resolve) => rl.question(q, resolve));

async function main() {
  console.log("\n=== Ignitz Solutions — Create Staff Login ===\n");

  const userId   = (await ask("User ID (e.g. hr_admin): ")).trim();
  const password = (await ask("Password: ")).trim();
  const fullName = (await ask("Full Name: ")).trim();
  let role       = (await ask("Role [Admin / HR / Viewer] (default HR): ")).trim();

  if (!userId || !password) {
    console.log("\n❌ User ID and Password are required.");
    rl.close(); process.exit(1);
  }
  if (!["Admin", "HR", "Viewer"].includes(role)) role = "HR";

  const hashed = await bcrypt.hash(password, 10);

  const sql = "INSERT INTO users (user_id, password, full_name, role) VALUES (?, ?, ?, ?)";
  db.query(sql, [userId, hashed, fullName, role], (err, result) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        console.log(`\n❌ User ID "${userId}" already exists. Choose a different one.`);
      } else {
        console.log("\n❌ Error:", err.message);
      }
    } else {
      console.log(`\n✅ Staff account created! User ID: "${userId}" — Role: ${role}`);
      console.log("   They can now log in at the Ignitz Solutions login page.\n");
    }
    rl.close();
    process.exit(0);
  });
}

main();
