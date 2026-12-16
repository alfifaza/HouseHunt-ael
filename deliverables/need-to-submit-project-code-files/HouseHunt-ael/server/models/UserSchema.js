
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        nik: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        phone: {
            type: String,
            required: true
        },

        type: {
            type: String,
            enum: ["renter", "owner", "admin"],
            default: "renter"
        },

        approvalStatus: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending"
        },

        granted: {
            type: String,
            enum: ["ungranted", "granted"],
            default: "ungranted"
        },

        // Status akses umum yang dikendalikan Admin
        accessStatus: {
            type: String,
            enum: ["active", "suspended"],
            default: "active"
        },

        accessReason: {
            type: String,
            default: ""
        },

        accessUpdatedAt: {
            type: Date,
            default: null
        },

        accessUpdatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        ktpFile: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("User", userSchema);
