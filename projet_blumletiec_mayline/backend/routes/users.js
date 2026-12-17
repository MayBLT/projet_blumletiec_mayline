
const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { generateTokens } = require('../services/jwtService');
const jwt = require('jsonwebtoken');
const router = express.Router();

/**
 * POST : créer un utilisateur.
 */
router.post('/', async (req, res) => {
    try {
        const { nom, email, motDePasse } = req.body;

        if (!nom || !email || !motDePasse) {
            return res.status(400).json({
                erreur: 'Tous les champs sont obligatoires.'
            });
        }

        const emailValide = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailValide.test(email)) {
            return res.status(400).json({
                erreur: 'Adresse e-mail invalide.'
            });
        }

        if (motDePasse.length < 8) {
            return res.status(400).json({
                erreur: 'Le mot de passe doit contenir au moins 8 caractères.'
            });
        }

        const utilisateurExistant = await User.findOne({
            where: { email }
        });

        if (utilisateurExistant) {
            return res.status(409).json({
                erreur: 'Cette adresse e-mail est déjà utilisée.'
            });
        }

        const motDePasseHash = await bcrypt.hash(motDePasse, 10);

        const utilisateur = await User.create({
            nom,
            email,
            motDePasse: motDePasseHash
        });

        res.status(201).json({
            id: utilisateur.id,
            nom: utilisateur.nom,
            email: utilisateur.email
        });

    } catch (error) {
        console.error('Erreur création utilisateur :', error);
        res.status(500).json({
            erreur: 'Impossible de créer cet utilisateur.'
        });
    }
});

/**
 * GET : récupérer tous les utilisateurs.
 */
router.get('/', async (req, res) => {
    try {
        const utilisateurs = await User.findAll({
            attributes: ['id', 'nom', 'email'],
            order: [['id', 'ASC']]
        });

        res.json(utilisateurs);

    } catch (error) {
        console.error('Erreur récupération utilisateurs :', error);
        res.status(500).json({
            erreur: 'Impossible de récupérer les utilisateurs.'
        });
    }
});

/**
 * POST : authentifier un utilisateur et générer ses JWT.
 */
async function login(req, res) {
    try {
        const { email } = req.body;
const motDePasse = req.body.motDePasse ?? req.body.password;

        if (!email || !motDePasse) {
            return res.status(400).json({
                erreur: 'E-mail et mot de passe obligatoires.'
            });
        }

        const utilisateur = await User.findOne({
            where: { email }
        });

        if (!utilisateur) {
            return res.status(401).json({
                erreur: 'Identifiants incorrects.'
            });
        }

        const motDePasseValide = await bcrypt.compare(
            motDePasse,
            utilisateur.motDePasse
        );

        if (!motDePasseValide) {
            return res.status(401).json({
                erreur: 'Identifiants incorrects.'
            });
        }

        const tokens = generateTokens(utilisateur);

        res.json({
            message: 'Authentification réussie.',
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            utilisateur: {
                id: utilisateur.id,
                nom: utilisateur.nom,
                email: utilisateur.email,
                role: utilisateur.role || 'user'
            }
        });

    } catch (error) {
        console.error('Erreur authentification :', error);
        res.status(500).json({
            erreur: 'Impossible de procéder à l’authentification.'
        });
    }
}
/**
 * POST : renouveler les tokens à partir d'un refresh token.
 */
async function refresh(req, res) {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(401).json({
                erreur: 'Refresh token manquant.'
            });
        }

        // Vérifie la signature et l'expiration du refresh token.
        const decoded = jwt.verify(
            refreshToken,
            process.env.JWT_REFRESH_SECRET
        );

        // Vérifie que l'utilisateur existe toujours.
        const utilisateur = await User.findByPk(decoded.id);

        if (!utilisateur) {
            return res.status(401).json({
                erreur: 'Utilisateur introuvable.'
            });
        }

        // Génère une nouvelle paire de tokens.
        const tokens = generateTokens(utilisateur);

        return res.json({
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            utilisateur: {
                id: utilisateur.id,
                nom: utilisateur.nom,
                email: utilisateur.email,
                role: utilisateur.role || 'user'
            }
        });

    } catch (error) {
        return res.status(401).json({
            erreur: 'Refresh token invalide ou expiré.'
        });
    }
}

// Conserve l'ancienne URL utilisée par le frontend.
router.post('/login', login);

/**
 * DELETE : supprimer un utilisateur.
 */
router.delete('/:id', async (req, res) => {
    try {
        const utilisateur = await User.findByPk(req.params.id);

        if (!utilisateur) {
            return res.status(404).json({
                erreur: 'Utilisateur introuvable.'
            });
        }

        await utilisateur.destroy();

        res.status(204).send();

    } catch (error) {
        console.error('Erreur suppression utilisateur :', error);
        res.status(500).json({
            erreur: 'Impossible de supprimer cet utilisateur.'
        });
    }
});
// Conserve l'ancienne URL utilisée par le frontend.

module.exports = router;
module.exports.login = login;
module.exports.refresh = refresh;
