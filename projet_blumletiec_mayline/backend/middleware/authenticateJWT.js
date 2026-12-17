
const jwt = require('jsonwebtoken');

/**
 * Middleware chargé de vérifier le JWT transmis
 * dans l'en-tête Authorization.
 */
function authenticateJWT(req, res, next) {
    const authHeader = req.headers.authorization;

    // Vérifie la présence du schéma Bearer.
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            erreur: 'Authentification requise.'
        });
    }

    // Récupère le token.
    const token = authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            erreur: 'Token manquant.'
        });
    }

    try {
        // Vérifie la signature et l'expiration du token.
        const decoded = jwt.verify(
            token,
            process.env.JWT_ACCESS_SECRET
        );

        // Rend les informations utilisateur accessibles aux routes.
        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            erreur: 'Token invalide ou expiré.'
        });
    }
}

module.exports = authenticateJWT;
