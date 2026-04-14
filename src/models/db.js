const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database('./database.sqlite', (err) => {
    if (err) console.error('❌ Erreur BDD:', err.message);
    else console.log('🛡️  ÆGIS Vault : Base de données connectée.');
});

db.serialize(() => {
    // Table Utilisateurs (Respect de l'intégrité)
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY, 
        username TEXT UNIQUE,
        password_hash TEXT,
        public_key TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Table Audit (Non-répudiation)
    db.run(`CREATE TABLE IF NOT EXISTS signatures (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        document_hash TEXT,
        signature_value TEXT,
        signed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id)
    )`);
});

module.exports = db;