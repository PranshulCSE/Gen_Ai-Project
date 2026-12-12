const express = require("express");
const rateLimit = require("express-rate-limit");
const authController = require("../controllers/authController");
const authenticateToken = require("../middleware/authenticateToken");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
});

router.post(
    "/register",
    authLimiter,
    validateRequest(["email", "password"]),
    authController.register
);
router.post(
    "/login",
    authLimiter,
    validateRequest(["email", "password"]),
    authController.login
);
router.get("/me", authenticateToken, authController.getCurrentUser);

module.exports = router;
