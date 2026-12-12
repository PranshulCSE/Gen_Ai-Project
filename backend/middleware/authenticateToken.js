const jwt = require("jsonwebtoken");
const { getJwtSecret } = require("../utils/authToken");

const authenticateToken = (req, res, next) => {
    const authorization = req.get("authorization") || "";
    const [scheme, token] = authorization.split(" ");

    if (scheme !== "Bearer" || !token) {
        return res.status(401).json({ error: "Authentication required" });
    }

    let payload;
    try {
        payload = jwt.verify(token, getJwtSecret(), {
            algorithms: ["HS256"],
            issuer: "gen-ai-chat",
        });
    } catch {
        return res.status(401).json({ error: "Invalid or expired token" });
    }

    if (!payload || typeof payload.sub !== "string") {
        return res.status(401).json({ error: "Invalid or expired token" });
    }

    req.user = { id: payload.sub };
    return next();
};

module.exports = authenticateToken;
