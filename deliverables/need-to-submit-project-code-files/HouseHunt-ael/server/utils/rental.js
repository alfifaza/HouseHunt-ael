function parseDateOnly(value) {
    if (value instanceof Date) {
        if (!Number.isFinite(value.getTime())) throw new Error("Invalid rental dates");
        return new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()));
    }
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        const parsed = new Date(value);
        if (!Number.isFinite(parsed.getTime())) throw new Error("Invalid rental dates");
        return new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()));
    }
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
        throw new Error("Invalid rental dates");
    }
    return date;
}

// Anniversary is calculated from the original start date, so Jan 31 -> Feb 28 -> Mar 31.
function addRentalUnits(startDate, units, period) {
    const start = parseDateOnly(startDate);
    const year = start.getUTCFullYear();
    const month = start.getUTCMonth();
    const day = start.getUTCDate();
    let targetYear = year;
    let targetMonth = month;
    if (period === "monthly") {
        const totalMonths = month + units;
        targetYear += Math.floor(totalMonths / 12);
        targetMonth = totalMonths % 12;
    } else if (period === "yearly") {
        targetYear += units;
    } else {
        throw new Error("Invalid property price period");
    }
    const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
    return new Date(Date.UTC(targetYear, targetMonth, Math.min(day, lastDay)));
}

function getRentalDuration(startDate, endDate, period) {
    const start = parseDateOnly(startDate);
    const end = parseDateOnly(endDate);
    if (end <= start) throw new Error("End date must be after start date");
    if (period === "daily") {
        const days = (end.getTime() - start.getTime()) / 86400000;
        if (!Number.isInteger(days)) throw new Error("Daily rental must use whole calendar days");
        return days;
    }
    if (!["monthly", "yearly"].includes(period)) throw new Error("Invalid property price period");
    for (let units = 1; units <= 600; units += 1) {
        const anniversary = addRentalUnits(start, units, period);
        if (anniversary.getTime() === end.getTime()) return units;
        if (anniversary > end) break;
    }
    throw new Error(period === "monthly"
        ? "For monthly rental, the end date must match the start date's monthly anniversary"
        : "For yearly rental, the end date must match the start date's yearly anniversary");
}

function calculateRentalAmount(startDate, endDate, price, period) {
    const rentalPrice = Number(price);
    if (!Number.isFinite(rentalPrice) || rentalPrice <= 0) throw new Error("Invalid property price");
    return getRentalDuration(startDate, endDate, period) * rentalPrice;
}

module.exports = { calculateRentalAmount, getRentalDuration, addRentalUnits };
