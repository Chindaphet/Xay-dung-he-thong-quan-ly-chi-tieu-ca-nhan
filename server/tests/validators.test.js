const test = require("node:test");
const assert = require("node:assert/strict");

const { validateTransaction } = require("../src/validators/transaction.validator");
const {
    validateBudget,
    validateBudgetUpdate,
    validateCategoryBudget,
    validateCategoryBudgetUpdate,
} = require("../src/validators/budget.validator");
const { validateRegister, validateLogin } = require("../src/validators/auth.validator");
const {
    validateSimulatorMonth,
    validateNonNegativeAmount,
    validateReductionPercentage,
} = require("../src/validators/simulator.validator");

const VALID_UUID = "550e8400-e29b-41d4-a716-446655440000";

test("validateTransaction accepts valid expense and rejects invalid inputs", () => {
    const ok = validateTransaction({
        categoryId: VALID_UUID,
        type: "expense",
        amount: "1250.50",
        description: "Groceries",
        transactionDate: "2026-05-10",
    });
    assert.equal(ok.isValid, true);
    assert.deepEqual(ok.errors, []);

    const bad = validateTransaction({
        categoryId: "not-a-uuid",
        type: "transfer",
        amount: -10,
        transactionDate: "2026-02-30",
        recurringId: VALID_UUID,
    });
    assert.equal(bad.isValid, false);
    assert.ok(bad.errors.length >= 5);

    const tooManyDecimals = validateTransaction({
        categoryId: VALID_UUID,
        type: "income",
        amount: "10.123",
    });
    assert.equal(tooManyDecimals.isValid, false);
});

test("budget validators enforce YYYY-MM, positive amounts, and allowed fields", () => {
    assert.equal(validateBudget({ month: "2026-04", totalAmount: 5000 }).isValid, true);
    assert.equal(validateBudget({ month: "2026-13", totalAmount: 5000 }).isValid, false);
    assert.equal(validateBudget({ month: "2026-04", totalAmount: 0 }).isValid, false);
    assert.equal(validateBudget({ month: "2026-04", totalAmount: 5000, extra: 1 }).isValid, false);

    assert.equal(validateBudgetUpdate({ totalAmount: "7500.25" }).isValid, true);
    assert.equal(validateBudgetUpdate({}).isValid, false);
    assert.equal(validateBudgetUpdate({ month: "2026-05" }).isValid, false);

    assert.equal(
        validateCategoryBudget({ categoryId: VALID_UUID, amount: 1200 }).isValid,
        true
    );
    assert.equal(
        validateCategoryBudgetUpdate({ amount: "999.99" }).isValid,
        true
    );
    assert.equal(
        validateCategoryBudgetUpdate({ amount: "999.99", extra: true }).isValid,
        false
    );
});

test("simulator validators check month, non-negative amount, and percentage bounds", () => {
    assert.equal(validateSimulatorMonth("2026-01"), true);
    assert.equal(validateSimulatorMonth("2026-00"), false);
    assert.equal(validateNonNegativeAmount(0), true);
    assert.equal(validateNonNegativeAmount(-1), false);
    assert.equal(validateReductionPercentage(100), true);
    assert.equal(validateReductionPercentage(100.01), false);
});

test("auth validators enforce username, email, password length, and supported language", () => {
    const valid = validateRegister({
        username: "devo_user1",
        full_name: "Devo User",
        email: "user@example.com",
        password: "StrongPassword123",
        preferred_language: "th",
    });
    assert.equal(valid.isValid, true);

    const invalid = validateRegister({
        username: "ab",
        full_name: "",
        email: "invalid-email",
        password: "short",
        preferred_language: "fr",
    });
    assert.equal(invalid.isValid, false);
    assert.equal(invalid.errors.length, 5);

    assert.equal(validateLogin({ identifier: "user@example.com", password: "secret" }).isValid, true);
    assert.equal(validateLogin({ identifier: "", password: "" }).isValid, false);
});
