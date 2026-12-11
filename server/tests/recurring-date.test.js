const test = require("node:test");
const assert = require("node:assert/strict");
const { getNextDueDate } = require("../src/utils/recurring-date.util");

test("daily frequency advances by 1 day including month/year boundaries", () => {
    assert.equal(getNextDueDate("2026-01-31", "2026-01-31", "daily"), "2026-02-01");
    assert.equal(getNextDueDate("2026-12-31", "2026-12-31", "daily"), "2027-01-01");
});

test("weekly frequency advances by 7 days", () => {
    assert.equal(getNextDueDate("2026-03-01", "2026-03-01", "weekly"), "2026-03-08");
    assert.equal(getNextDueDate("2026-03-28", "2026-03-28", "weekly"), "2026-04-04");
});

test("monthly frequency preserves anchor day and clamps to end of shorter months", () => {
    // Jan 31 -> Feb 28 (non-leap) -> Mar 31 (restores anchor day 31)
    assert.equal(getNextDueDate("2026-01-31", "2026-01-31", "monthly"), "2026-02-28");
    assert.equal(getNextDueDate("2026-01-31", "2026-02-28", "monthly"), "2026-03-31");
    // Leap year Feb 29
    assert.equal(getNextDueDate("2024-01-31", "2024-01-31", "monthly"), "2024-02-29");
    // Year rollover Dec -> Jan
    assert.equal(getNextDueDate("2026-12-15", "2026-12-15", "monthly"), "2027-01-15");
});

test("yearly frequency handles leap-day anchor dates", () => {
    assert.equal(getNextDueDate("2024-02-29", "2024-02-29", "yearly"), "2025-02-28");
    assert.equal(getNextDueDate("2024-02-29", "2027-02-28", "yearly"), "2028-02-29");
});

test("invalid dates and unsupported frequencies throw errors", () => {
    assert.throws(() => getNextDueDate("2026-02-30", "2026-02-01", "monthly"), /Invalid calendar date/);
    assert.throws(() => getNextDueDate("01/01/2026", "2026-01-01", "daily"), /YYYY-MM-DD/);
    assert.throws(() => getNextDueDate("2026-01-01", "2026-01-01", "quarterly"), /Unsupported recurring frequency/);
});
