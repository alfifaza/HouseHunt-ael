const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateRentalAmount, getRentalDuration, addRentalUnits } = require("../utils/rental");

test("daily rental uses exact calendar day duration", () => {
    assert.equal(calculateRentalAmount("2026-01-01", "2026-01-04", 100000, "daily"), 300000);
    assert.equal(getRentalDuration("2026-01-01", "2026-01-02", "daily"), 1);
});

test("monthly rental follows the start date anniversary", () => {
    assert.equal(calculateRentalAmount("2026-01-15", "2026-03-15", 1500000, "monthly"), 3000000);
    assert.equal(calculateRentalAmount("2026-01-31", "2026-02-28", 1500000, "monthly"), 1500000);
    assert.equal(addRentalUnits("2026-01-31", 1, "monthly").toISOString().slice(0, 10), "2026-02-28");
    assert.equal(addRentalUnits("2026-01-31", 2, "monthly").toISOString().slice(0, 10), "2026-03-31");
    assert.throws(() => getRentalDuration("2026-01-15", "2026-02-14", "monthly"), /monthly anniversary/);
});

test("yearly rental follows the start month and day", () => {
    assert.equal(calculateRentalAmount("2026-12-15", "2028-12-15", 12000000, "yearly"), 24000000);
    assert.equal(addRentalUnits("2024-02-29", 1, "yearly").toISOString().slice(0, 10), "2025-02-28");
    assert.throws(() => getRentalDuration("2026-12-15", "2027-12-14", "yearly"), /yearly anniversary/);
});

test("invalid dates, prices, and periods are rejected", () => {
    assert.throws(() => calculateRentalAmount("2026-01-02", "2026-01-01", 1000, "daily"));
    assert.throws(() => calculateRentalAmount("2026-01-01", "2026-01-02", 0, "daily"));
    assert.throws(() => calculateRentalAmount("2026-01-01", "2026-01-02", 1000, "weekly"));
});
