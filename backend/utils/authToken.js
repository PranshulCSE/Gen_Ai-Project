const jwt = require("jsonwebtoken");

function getJwtSecret() {
    const secret = process.env.JWT_SECRET;

    if (!secret || Buffer.byteLength(secret) < 32) {
        throw new Error("JWT_SECRET must be set to at least 32 characters");
    }

    return secret;
}

function createAccessToken(userId) {
    return jwt.sign(
        { sub: String(userId) },
        getJwtSecret(),
        {
            algorithm: "HS256",
            expiresIn: "12h",
            issuer: "gen-ai-chat",
        }
    );
}

module.exports = { createAccessToken, getJwtSecret };
