const test = require("node:test");
const assert = require("node:assert/strict");

const { generateAccessToken, verifyAccessToken } = require("../src/utils/token.util");
const { generateRefreshToken, hashRefreshToken } = require("../src/utils/refresh-token.util");
const { generatePasswordResetToken, hashPasswordResetToken } = require("../src/utils/password-reset.util");

test("JWT access token round-trips user claims and rejects tampered tokens", () => {
    const previousSecret = process.env.JWT_SECRET;
    process.env.JWT_SECRET = "test-secret-for-unit-tests-only-32chars!";

    try {
        const user = {
            user_id: "550e8400-e29b-41d4-a716-446655440000",
            username: "tester",
        };
        const token = generateAccessToken(user);
        const decoded = verifyAccessToken(token);

        assert.equal(decoded.user_id, user.user_id);
        assert.equal(decoded.username, user.username);
        assert.equal(decoded.iss, "personal-expense-api");
        assert.equal(decoded.sub, user.user_id);

        assert.throws(() => verifyAccessToken(`${token}tampered`));
    } finally {
        if (previousSecret === undefined) {
            delete process.env.JWT_SECRET;
        } else {
            process.env.JWT_SECRET = previousSecret;
        }
    }
});

test("refresh and password reset tokens generate unique values and hash deterministically", () => {
    const r1 = generateRefreshToken();
    const r2 = generateRefreshToken();
    assert.notEqual(r1, r2);
    assert.equal(hashRefreshToken(r1), hashRefreshToken(r1));
    assert.notEqual(hashRefreshToken(r1), r1);

    const p1 = generatePasswordResetToken();
    const p2 = generatePasswordResetToken();
    assert.notEqual(p1, p2);
    assert.equal(hashPasswordResetToken(p1), hashPasswordResetToken(p1));
    assert.notEqual(hashPasswordResetToken(p1), p1);
});
