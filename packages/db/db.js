const Database = require("better-sqlite3");
const path = require("path");

const dbPath = path.resolve(__dirname, "study.db");
const db = new Database(dbPath);

// Create quizzes table
db.prepare(`
  CREATE TABLE IF NOT EXISTS quizzes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    question TEXT,
    answer TEXT
  )
`).run();

module.exports = db;
