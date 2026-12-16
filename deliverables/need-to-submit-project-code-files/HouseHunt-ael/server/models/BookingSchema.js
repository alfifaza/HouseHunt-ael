
const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
    propertyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Property",
        required: true
    },
    ownerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    userName: {
        type: String,
        required: true
    },
    userContact: {
        type: String,
        required: true
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    message: {
        type: String,
        default: ""
    },

    // Payment information
    paymentMethod: {
        type: String,
        enum: ["qris"],
        default: "qris"
    },
    paymentStatus: {
        type: String,
        enum: [
            "unpaid",
            "pending_verification",
            "paid",
            "rejected",
            "refunded"
        ],
        default: "unpaid"
    },
    paymentAmount: {
        type: Number,
        default: 0
    },
    paymentDueAt: {
        type: Date,
        default: null
    },
    paymentProofPath: {
        type: String,
        default: null
    },
    paymentSubmittedAt: {
        type: Date,
        default: null
    },
    paymentVerifiedAt: {
        type: Date,
        default: null
    },
    paymentVerifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },
    paymentRejectionReason: {
        type: String,
        default: ""
    },

    // Booking decision
    bookingStatus: {
        type: String,
        enum: ["pending", "confirmed", "rejected", "cancelled"],
        default: "pending"
    },
    bookingStatusUpdatedAt: {
        type: Date,
        default: null
    },
    bookingStatusUpdatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },
    bookingRejectionReason: {
        type: String,
        default: ""
    },

    // Access code
    accessCode: {
        type: String,
        default: undefined,
        unique: true,
        sparse: true
    },
    accessCodeIssuedAt: {
        type: Date,
        default: null
    },

    // Payment decision audit
    paymentStatusUpdatedAt: {
        type: Date,
        default: null
    },
    paymentStatusUpdatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    }

}, { timestamps: true });

module.exports = mongoose.model("Booking", bookingSchema);
