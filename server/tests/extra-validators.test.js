const test = require("node:test");
const assert = require("node:assert/strict");

const {
    validateCategory,
    validateCategoryUpdate,
    validateCategoryId,
    validateCategoryStatus,
} = require("../src/validators/category.validator");

const {
    validatePaymentMethod,
    validatePaymentMethodUpdate,
    validatePaymentMethodId,
    validatePaymentMethodStatus,
} = require("../src/validators/payment-method.validator");

const { validateSettings } = require("../src/validators/settings.validator");
const { validateRecurring } = require("../src/validators/recurring.validator");

const VALID_UUID = "550e8400-e29b-41d4-a716-446655440000";

test("category validators enforce name, type, HEX color, and reject isDefault", () => {
    assert.equal(
        validateCategory({
            name: "Groceries",
            type: "expense",
            color: "#2563EB",
            icon: "cart",
        }).isValid,
        true
    );

    const invalid = validateCategory({
        name: "   ",
        type: "saving",
        color: "blue",
        isDefault: true,
    });
    assert.equal(invalid.isValid, false);
    assert.ok(invalid.errors.length >= 4);

    assert.equal(validateCategoryUpdate({ name: "Food", color: "#10B981" }).isValid, true);
    assert.equal(validateCategoryUpdate({}).isValid, false);
    assert.equal(validateCategoryUpdate({ type: "income" }).isValid, false);
    assert.equal(validateCategoryId(VALID_UUID), true);
    assert.equal(validateCategoryId("bad-id"), false);
    assert.equal(validateCategoryStatus(true), true);
    assert.equal(validateCategoryStatus("true"), false);
});

test("payment method validators enforce allowed types and update whitelist", () => {
    assert.equal(
        validatePaymentMethod({ name: "PromptPay", type: "e_wallet" }).isValid,
        true
    );
    assert.equal(
        validatePaymentMethod({ name: "", type: "crypto" }).isValid,
        false
    );

    assert.equal(validatePaymentMethodUpdate({ name: "Visa" }).isValid, true);
    assert.equal(validatePaymentMethodUpdate({ extra: 1 }).isValid, false);
    assert.equal(validatePaymentMethodId(VALID_UUID), true);
    assert.equal(validatePaymentMethodStatus(false), true);
    assert.equal(validatePaymentMethodStatus(0), false);
});

test("settings validator checks theme, currency, and numberFormat", () => {
    assert.equal(
        validateSettings({
            theme: "dark",
            currency: "THB",
            numberFormat: "en-US",
        }).isValid,
        true
    );

    const bad = validateSettings({
        theme: "neon",
        currency: "EUR",
        numberFormat: "fr-FR",
    });
    assert.equal(bad.isValid, false);
    assert.ok(bad.errors.theme);
    assert.ok(bad.errors.currency);
    assert.ok(bad.errors.numberFormat);
});

test("recurring validator checks UUIDs, positive amount, frequency, and date order", () => {
    assert.equal(
        validateRecurring({
            categoryId: VALID_UUID,
            type: "expense",
            amount: "2500.00",
            description: "Monthly rent",
            frequency: "monthly",
            startDate: "2026-01-01",
            endDate: "2026-12-01",
        }).isValid,
        true
    );

    const bad = validateRecurring({
        categoryId: "invalid",
        type: "expense",
        amount: -50,
        frequency: "quarterly",
        startDate: "2026-05-10",
        endDate: "2026-04-01",
    });
    assert.equal(bad.isValid, false);
    assert.ok(bad.errors.length >= 4);
});
