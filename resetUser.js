// resetUser.js — Manage staff login accounts: list, reset password, or delete.
// Usage:  node resetUser.js

require("dotenv").config();
const readline = require("readline");
const bcrypt   = require("bcryptjs");
const db       = require("./db");

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise((resolve) => rl.question(q, resolve));

function listUsers() {
  return new Promise((resolve, reject) => {
    db.query("SELECT user_id, full_name, role, created_at FROM users ORDER BY id", (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

async function main() {
  console.log("\n=== Ignitz Solutions — Manage Staff Accounts ===\n");

  const users = await listUsers();
  if (users.length === 0) {
    console.log("No staff accounts found yet. Run 'node createUser.js' to create one.\n");
    rl.close(); process.exit(0);
  }

  console.log("Existing accounts:\n");
  console.log("  User ID".padEnd(20) + "Full Name".padEnd(25) + "Role");
  console.log("  " + "-".repeat(55));
  users.forEach(u => {
    console.log("  " + u.user_id.padEnd(18) + (u.full_name || "—").padEnd(25) + u.role);
  });

  console.log("\nWhat do you want to do?");
  console.log("  1) Reset a password");
  console.log("  2) Change a User ID");
  console.log("  3) Delete an account");
  console.log("  4) Exit\n");

  const choice = (await ask("Enter 1, 2, 3, or 4: ")).trim();

  if (choice === "1") {
    const userId = (await ask("\nUser ID to reset password for: ")).trim();
    const newPassword = (await ask("New password: ")).trim();
    if (!newPassword) { console.log("\n❌ Password cannot be empty."); rl.close(); process.exit(1); }

    const hashed = await bcrypt.hash(newPassword, 10);
    db.query("UPDATE users SET password = ? WHERE user_id = ?", [hashed, userId], (err, result) => {
      if (err) console.log("\n❌ Error:", err.message);
      else if (result.affectedRows === 0) console.log(`\n❌ No account found with User ID "${userId}".`);
      else console.log(`\n✅ Password reset for "${userId}". They can log in with the new password now.\n`);
      rl.close(); process.exit(0);
    });

  } else if (choice === "2") {
    const oldId = (await ask("\nCurrent User ID: ")).trim();
    const newId = (await ask("New User ID: ")).trim();
    if (!newId) { console.log("\n❌ New User ID cannot be empty."); rl.close(); process.exit(1); }

    db.query("UPDATE users SET user_id = ? WHERE user_id = ?", [newId, oldId], (err, result) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") console.log(`\n❌ User ID "${newId}" is already taken.`);
        else console.log("\n❌ Error:", err.message);
      } else if (result.affectedRows === 0) {
        console.log(`\n❌ No account found with User ID "${oldId}".`);
      } else {
        console.log(`\n✅ User ID changed from "${oldId}" to "${newId}".\n`);
      }
      rl.close(); process.exit(0);
    });

  } else if (choice === "3") {
    const userId = (await ask("\nUser ID to delete: ")).trim();
    const confirm = (await ask(`Type "yes" to confirm deleting "${userId}": `)).trim().toLowerCase();
    if (confirm !== "yes") { console.log("\nCancelled — no changes made.\n"); rl.close(); process.exit(0); }

    db.query("DELETE FROM users WHERE user_id = ?", [userId], (err, result) => {
      if (err) console.log("\n❌ Error:", err.message);
      else if (result.affectedRows === 0) console.log(`\n❌ No account found with User ID "${userId}".`);
      else console.log(`\n✅ Account "${userId}" deleted.\n`);
      rl.close(); process.exit(0);
    });

  } else {
    console.log("\nNo changes made.\n");
    rl.close(); process.exit(0);
  }
}

main();
