const express = require("express");
const chatController = require("../controllers/chatController");
const authenticateToken = require("../middleware/authenticateToken");
const validateRequest = require("../middleware/validateRequest");
const rateLimit = require("express-rate-limit");

const router = express.Router();
const chatLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: "draft-8",
    legacyHeaders: false,
});

router.use(authenticateToken);

router.post("/start", chatLimiter, chatController.startConversation);
router.post(
    "/message",
    chatLimiter,
    validateRequest(["conversationId", "message"]),
    chatController.sendMessage
);
router.get("/history/:id", chatController.getConversationHistory);
router.delete("/:id", chatController.deleteConversation);

module.exports = router;
