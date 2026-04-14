require('dotenv').config();
const express = require('express');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const helmet = require('helmet');

const db = require('./src/models/db');
const cryptoService = require('./src/services/crypto.service');

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

// Sécurité et Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json());
app.use(express.static('public'));

// LOGS
app.use((req, res, next) => {
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
    next();
});

// 1. Création d'identité
app.post('/api/register', async (req, res) => {
    try {
        const { username } = req.body;
        const userId = uuidv4();
        const publicKey = await cryptoService.generateIdentity(userId, process.env.SYSTEM_SECRET);

        db.run(`INSERT INTO users (id, username, public_key) VALUES (?, ?, ?)`, 
            [userId, username, publicKey], (err) => {
                if (err) return res.status(400).json({ error: "Erreur BDD" });
                res.json({ userId, publicKey });
            });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 2. Signature de document
app.post('/api/sign', upload.single('document'), async (req, res) => {
    try {
        const { userId } = req.body;
        if (!req.file || !userId) return res.status(400).json({ error: "Données manquantes" });

        const fileBuffer = req.file.buffer;
        const hash = cryptoService.hashDocument(fileBuffer);
        const signature = cryptoService.signData(fileBuffer, userId, process.env.SYSTEM_SECRET);

        db.run(`INSERT INTO signatures (id, user_id, document_hash, signature_value) VALUES (?, ?, ?, ?)`,
            [uuidv4(), userId, hash, signature], (err) => {
                if (err) console.error(err);
                res.json({ hash, signature });
            });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Erreur lors de la signature" });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🛡️ ÆGIS ONLINE : http://localhost:${PORT}`);
});