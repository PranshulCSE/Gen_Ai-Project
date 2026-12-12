const { MAX_MESSAGE_LENGTH } = require("../utils/chatLimits");

const validateRequest = (fields = [], source = "body") => {
    return (req, res, next) => {
        const target = req[source] || {};
        const missingFields = fields.filter((field) => {
            const value = target[field];
            return typeof value !== "string" || value.trim() === "";
        });

        if (missingFields.length > 0) {
            return res.status(400).json({
                error: `Missing required field(s): ${missingFields.join(", ")}`,
            });
        }

        for (const field of fields) {
            if (field !== "password") {
                target[field] = target[field].trim();
            }
        }

        if (
            fields.includes("message") &&
            target.message.length > MAX_MESSAGE_LENGTH
        ) {
            return res.status(413).json({
                error: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer`,
            });
        }

        next();
    };
};

module.exports = validateRequest; 