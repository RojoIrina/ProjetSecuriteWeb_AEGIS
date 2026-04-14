const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

class CryptoService {
    constructor() {
        this.keyPath = path.join(__dirname, '../../keys');
        if (!fs.existsSync(this.keyPath)) {
            fs.mkdirSync(this.keyPath, { recursive: true });
        }
    }

    // Génération des clés RSA-4096
    async generateIdentity(userId, systemSecret) {
        return new Promise((resolve, reject) => {
            crypto.generateKeyPair('rsa', {
                modulusLength: 4096,
                publicKeyEncoding: { type: 'spki', format: 'pem' },
                privateKeyEncoding: {
                    type: 'pkcs8',
                    format: 'pem',
                    cipher: 'aes-256-cbc',
                    passphrase: systemSecret
                }
            }, (err, publicKey, privateKey) => {
                if (err) return reject(err);
                const filePath = path.join(this.keyPath, `${userId}_private.pem`);
                fs.writeFileSync(filePath, privateKey, { mode: 0o600 });
                resolve(publicKey);
            });
        });
    }

    // Calcul de l'empreinte numérique (Hash)
    hashDocument(buffer) {
        return crypto.createHash('sha512').update(buffer).digest('hex');
    }

    // Signature numérique avec la clé privée
    signData(dataBuffer, userId, systemSecret) {
        const privateKeyPath = path.join(this.keyPath, `${userId}_private.pem`);
        const privateKeyPem = fs.readFileSync(privateKeyPath, 'utf8');

        const privateKey = crypto.createPrivateKey({
            key: privateKeyPem,
            format: 'pem',
            passphrase: systemSecret
        });

        const signer = crypto.createSign('sha512');
        signer.update(dataBuffer);
        signer.end();

        return signer.sign(privateKey, 'hex');
    }
}

module.exports = new CryptoService();