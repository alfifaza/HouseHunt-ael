
const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema({
    ownerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    ownerName: {
        type: String,
        required: true
    },

    ownerContact: {
        type: String,
        required: true
    },

    propertyTitle: {
        type: String,
        default: ""
    },

    propertyType: {
        type: String,
        enum: ["Apartment", "House", "Villa", "Kost/Studio"],
        required: true
    },

    propertyAdType: {
        type: String,
        default: "Rent"
    },

    propertyAddress: {
        type: String,
        required: true
    },

    propertyAmt: {
        type: Number,
        required: true
    },

    pricePeriod: {
        type: String,
        enum: ["daily", "monthly", "yearly"],
        default: "monthly",
        required: true
    },

    furnishingStatus: {
        type: String,
        enum: ["Furnished", "Semi-Furnished", "Unfurnished"],
        required: true
    },

    bedrooms: {
        type: Number,
        default: 0
    },

    bathrooms: {
        type: Number,
        default: 0
    },

    buildingArea: {
        type: Number,
        default: 0
    },

    landArea: {
        type: Number,
        default: 0
    },

    amenities: [{
        type: String
    }],

    propertyImage: {
        type: String,
        default: ""
    },

    propertyImages: {
        type: [String],
        default: []
    },

    additionalInfo: {
        type: String,
        default: ""
    },

    approvalStatus: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending"
    },

    rejectionReason: {
        type: String,
        default: ""
    },

    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    reviewedAt: {
        type: Date,
        default: null
    },

    isAvailable: {
        type: String,
        enum: ["Available", "Booked"],
        default: "Available"
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("Property", propertySchema);
