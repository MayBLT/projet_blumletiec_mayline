
// Chargement des variables d'environnement.
require('dotenv').config();

const Pollution = require('./models/Pollution');

const express = require('express');
const cors = require('cors');

const sequelize = require('./config/database');
const User = require('./models/User');

const pollutionsRoutes = require('./routes/pollutions');
const usersRoutes = require('./routes/users');

const app = express();
const port = process.env.PORT || 3001;

const authenticateJWT = require('./middleware/authenticateJWT');

// Autorise les requêtes provenant du frontend Angular.
app.use(cors());

// Permet à Express de lire les données JSON.
app.use(express.json());

// Route de vérification de l'API.
app.get('/', (req, res) => {
    res.json({
        message: 'API pollution opérationnelle'
    });
});

// Branchement des routes REST.
app.use('/api/pollutions', authenticateJWT, pollutionsRoutes);
app.use('/api/users', usersRoutes);

// Routes de connexion demandées dans les sujets Ex06 et TP07.
app.post('/api/utilisateur/login', usersRoutes.login);
app.post('/api/auth/login', usersRoutes.login);

// Renouvellement des tokens JWT.
app.post('/api/auth/refresh', usersRoutes.refresh);

// Démarrage du serveur après vérification de la base.
async function startServer() {
    try {
        // Vérification de la connexion PostgreSQL.
        await sequelize.authenticate();
        console.log('Connexion PostgreSQL établie.');

        // Crée la table users uniquement si elle n'existe pas.
        await User.sync();
	console.log('Table users vérifiée.');

	await Pollution.sync();
	console.log('Table pollution vérifiée.');

        // Démarrage du serveur Express.
        app.listen(port, '0.0.0.0', () => {
            console.log(`API démarrée sur le port ${port}`);
        });

    } catch (error) {
        console.error('Erreur de démarrage de l API :', error);
        process.exit(1);
    }
}

startServer();
