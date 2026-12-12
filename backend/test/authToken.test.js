const test = require("node:test");
const assert = require("node:assert/strict");

process.env.JWT_SECRET = "test-secret-with-at-least-32-bytes-long";

const authenticateToken = require("../middleware/authenticateToken");
const { createAccessToken } = require("../utils/authToken");

function authenticate(authorization) {
    const req = { get: () => authorization };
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

    authenticateToken(req, res, () => {
        nextCalled = true;
    });

    return { nextCalled, req, res };
}

test("authentication rejects requests without a bearer token", () => {
    const result = authenticate("");
    assert.equal(result.res.statusCode, 401);
    assert.equal(result.nextCalled, false);
});

test("authentication accepts valid tokens and rejects invalid ones", () => {
    const valid = authenticate(`Bearer ${createAccessToken("user-id")}`);
    assert.equal(valid.nextCalled, true);
    assert.deepEqual(valid.req.user, { id: "user-id" });

    const invalid = authenticate("Bearer invalid-token");
    assert.equal(invalid.res.statusCode, 401);
    assert.equal(invalid.nextCalled, false);
});
