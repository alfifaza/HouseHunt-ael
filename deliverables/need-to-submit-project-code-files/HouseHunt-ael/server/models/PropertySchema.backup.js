const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema({
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    ownerName: { type: String, required: true },
    ownerContact: { type: String, required: true },
    propertyType: { type: String, enum: ["Apartment", "House", "Villa", "Kost/Studio"], required: true },
    propertyAdType: { type: String, default: "Rent" },
    propertyAddress: { type: String, required: true },
    propertyAmt: { type: Number, required: true },
    furnishingStatus: { type: String, enum: ["Furnished", "Semi-Furnished", "Unfurnished"], required: true },
    amenities: [{ type: String }],
    propertyImage: { type: String, default: "" },
    additionalInfo: { type: String, default: "" },
    isAvailable: { type: String, enum: ["Available", "Booked"], default: "Available" }
}, { timestamps: true });

module.exports = mongoose.model("Property", propertySchema);
