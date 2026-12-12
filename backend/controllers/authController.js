const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { createAccessToken } = require("../utils/authToken");

const PASSWORD_MIN_LENGTH = 10;

function validEmail(email) {
    return (
        typeof email === "string" &&
        email.length <= 254 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    );
}

function validPassword(password) {
    return (
        typeof password === "string" &&
        password.length >= PASSWORD_MIN_LENGTH &&
        Buffer.byteLength(password) <= 72
    );
}

function authResponse(user) {
    return {
        token: createAccessToken(user._id),
        user: { id: String(user._id), email: user.email },
    };
}

const register = async (req, res, next) => {
    const email = typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    const { password } = req.body;

    if (!validEmail(email) || !validPassword(password)) {
        return res.status(400).json({
            error: "Enter a valid email and a password of 10-72 bytes",
        });
    }

    try {
        const passwordHash = await bcrypt.hash(password, 12);
        const user = await User.create({ email, passwordHash });
        return res.status(201).json(authResponse(user));
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                error: "An account with this email already exists",
            });
        }

        return next(error);
    }
};

const login = async (req, res, next) => {
    const email = typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    const { password } = req.body;

    if (!validEmail(email) || !validPassword(password)) {
        return res.status(401).json({ error: "Invalid email or password" });
    }

    try {
        const user = await User.findOne({ email }).select("+passwordHash");
        const passwordMatches = user
            ? await bcrypt.compare(password, user.passwordHash)
            : false;

        if (!passwordMatches) {
            return res.status(401).json({ error: "Invalid email or password" });
        }

        return res.status(200).json(authResponse(user));
    } catch (error) {
        return next(error);
    }
};

const getCurrentUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id).select("email");

        if (!user) {
            return res.status(401).json({ error: "Account no longer exists" });
        }

        return res.status(200).json({
            user: { id: String(user._id), email: user.email },
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = { getCurrentUser, login, register };
