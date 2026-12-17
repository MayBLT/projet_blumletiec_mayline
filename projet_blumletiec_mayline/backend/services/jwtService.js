
const jwt = require('jsonwebtoken');

/**
 * Génère un access token et un refresh token
 * pour un utilisateur authentifié.
 */
function generateTokens(utilisateur) {
    const payload = {
        id: utilisateur.id,
        email: utilisateur.email,
        nom: utilisateur.nom,
        role: utilisateur.role || 'user'
    };

    const accessToken = jwt.sign(
        payload,
        process.env.JWT_ACCESS_SECRET,
        {
            expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m'
        }
    );

    const refreshToken = jwt.sign(
        { id: utilisateur.id },
        process.env.JWT_REFRESH_SECRET,
        {
            expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
        }
    );

    return {
        accessToken,
        refreshToken
    };
}

module.exports = { generateTokens };
