const test = require("node:test");
const assert = require("node:assert/strict");
const validateRequest = require("../middleware/validateRequest");
const {
    MAX_MESSAGE_LENGTH,
    trimHistory,
} = require("../utils/chatLimits");

function runValidation(body) {
    const req = { body };
    const res = {
        statusCode: 200,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(data) {
            this.data = data;
            return this;
        },
    };
    let nextCalled = false;

    validateRequest(["conversationId", "message"])(req, res, () => {
        nextCalled = true;
    });

    return { nextCalled, req, res };
}

test("chat request validation rejects non-string and empty values", () => {
    assert.equal(runValidation({ conversationId: "id", message: 4 }).res.statusCode, 400);
    assert.equal(runValidation({ conversationId: " ", message: "hi" }).res.statusCode, 400);
});

test("chat request validation trims accepted values and rejects oversized messages", () => {
    const accepted = runValidation({ conversationId: " id ", message: " hi " });
    assert.equal(accepted.nextCalled, true);
    assert.deepEqual(accepted.req.body, { conversationId: "id", message: "hi" });

    const oversized = runValidation({
        conversationId: "id",
        message: "x".repeat(MAX_MESSAGE_LENGTH + 1),
    });
    assert.equal(oversized.res.statusCode, 413);
});

test("request validation preserves password whitespace", () => {
    const req = { body: { email: " user@example.com ", password: "  long password  " } };
    const res = {
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(data) {
            this.data = data;
            return this;
        },
    };

    validateRequest(["email", "password"])(req, res, () => {});

    assert.equal(req.body.email, "user@example.com");
    assert.equal(req.body.password, "  long password  ");
});

test("history trimming keeps only the configured newest messages", () => {
    assert.deepEqual(trimHistory([1, 2, 3, 4], 2), [3, 4]);
    assert.deepEqual(trimHistory([1, 2], 10), [1, 2]);
});
