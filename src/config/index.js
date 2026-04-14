require('dotenv').config(); // Charge les variables du fichier .env

module.exports = {
    PORT: process.env.PORT || 3000,
    // Secret pour chiffrer la BDD ou les tokens
    SYSTEM_SECRET: process.env.SYSTEM_SECRET || 'dev_secret_ultra_long_a_changer_en_prod', 
    DATABASE_FILE: './database.sqlite',
    KEY_STORE_PATH: './keys/'
};