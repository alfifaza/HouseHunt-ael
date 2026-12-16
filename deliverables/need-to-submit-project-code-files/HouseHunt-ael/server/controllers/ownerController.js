
const Property = require("../models/PropertySchema");
const Booking = require("../models/BookingSchema");
const User = require("../models/UserSchema");
const mongoose = require("mongoose");
const { calculateRentalAmount } = require("../utils/rental");

const parseAmenities = (value) => {
    if (value === undefined) return undefined;
    if (Array.isArray(value)) return value;
    if (typeof value !== "string") return [];
    try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed : [value]; }
    catch { return value.split(",").map((item) => item.trim()).filter(Boolean); }
};

// Add new property
exports.addProperty = async (req, res) => {
    try {
        const {
            propertyTitle,
            propertyType,
            propertyAddress,
            propertyAmt,
            pricePeriod,
            furnishingStatus,
            amenities,
            additionalInfo
        } = req.body;

        const owner = await User.findById(req.user.id).select("name phone");
        if (!owner) return res.status(404).json({ success: false, message: "Owner account not found" });

        const property = await Property.create({
            ownerId: req.user.id,
            ownerName: owner.name,
            ownerContact: owner.phone,
            propertyTitle: String(propertyTitle || "").trim(),
            propertyType,
            propertyAddress,
            propertyAmt: Number(propertyAmt),
            pricePeriod,
            furnishingStatus,
            amenities: parseAmenities(amenities) || [],
            propertyImage: req.file
                ? `/uploads/${req.file.filename}`
                : "",
            additionalInfo
        });

        res.status(201).json({
            success: true,
            message: "Property added successfully",
            property
        });
    } catch (error) {
        console.error("Add property error:", error);
        res.status(error.name === "ValidationError" ? 400 : 500).json({
            success: false,
            message: error.message || "Failed to add property"
        });
    }
};

// Get properties owned by logged-in owner
exports.getMyProperties = async (req, res) => {
    try {
        const properties = await Property.find({
            ownerId: req.user.id
        });

        res.status(200).json({
            success: true,
            properties
        });
    } catch (error) {
        console.error("Get my properties error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch properties"
        });
    }
};

// Update property
exports.updateProperty = async (req, res) => {
    try {
        const property = await Property.findOne({
            _id: req.params.id,
            ownerId: req.user.id
        });

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found"
            });
        }

        const allowedFields = [
            "propertyTitle",
            "propertyType",
            "propertyAddress",
            "propertyAmt",
            "pricePeriod",
            "furnishingStatus",
            "amenities",
            "additionalInfo",
            "isAvailable"
        ];

        if (req.body.isAvailable !== undefined && !["Available", "Booked"].includes(req.body.isAvailable)) {
            return res.status(400).json({ success: false, message: "Invalid property availability" });
        }
        if (req.body.isAvailable === "Available") {
            const activeBooking = await Booking.findOne({ propertyId: property._id, bookingStatus: "confirmed", paymentStatus: { $ne: "refunded" } });
            if (activeBooking) return res.status(409).json({ success: false, message: "Property cannot be marked available while it has an active confirmed booking" });
        }

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                property[field] = field === "amenities" ? parseAmenities(req.body[field]) : req.body[field];
            }
        });

        if (req.file) {
            property.propertyImage = `/uploads/${req.file.filename}`;
        }

        const listingFields = ["propertyTitle", "propertyType", "propertyAddress", "propertyAmt", "pricePeriod", "furnishingStatus", "amenities", "additionalInfo", "propertyImage"];
        const listingChanged = listingFields.some((field) => property.isModified(field));
        if (listingChanged || property.approvalStatus === "rejected") {
            // Material listing edits must be reviewed again before being shown to renters.
            property.approvalStatus = "pending";
            property.rejectionReason = "";
            property.reviewedBy = null;
            property.reviewedAt = null;
        }

        await property.save();

        res.status(200).json({
            success: true,
            message: "Property updated successfully",
            property
        });
    } catch (error) {
        console.error("Update property error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update property"
        });
    }
};

// Delete property
exports.deleteProperty = async (req, res) => {
    try {
        const property = await Property.findOne({
            _id: req.params.id,
            ownerId: req.user.id
        });

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found"
            });
        }

        const activeBooking = await Booking.findOne({
            propertyId: property._id,
            bookingStatus: "confirmed",
            paymentStatus: { $ne: "refunded" }
        });

        if (activeBooking) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete a property with a confirmed booking"
            });
        }

        await property.deleteOne();

        res.status(200).json({
            success: true,
            message: "Property deleted successfully"
        });
    } catch (error) {
        console.error("Delete property error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to delete property"
        });
    }
};

// Owner can only monitor bookings
exports.getOwnerBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({
            ownerId: req.user.id
        })
            .populate("propertyId")
            .populate("userId", "name email phone");

        res.status(200).json({
            success: true,
            bookings
        });
    } catch (error) {
        console.error("Get owner bookings error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch booking requests" });
    }
};


// Only the owner of the property may accept or reject its booking request.
exports.updateOwnerBookingStatus = async (req, res) => {
    let reservedPropertyId = null;
    try {
        const { bookingStatus } = req.body;
        if (!["confirmed", "rejected"].includes(bookingStatus)) return res.status(400).json({ success: false, message: "Booking status must be confirmed or rejected" });
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ success: false, message: "Invalid booking ID" });
        const booking = await Booking.findOne({ _id: req.params.id, ownerId: req.user.id });
        if (!booking) return res.status(404).json({ success: false, message: "Booking request not found" });
        if (booking.bookingStatus !== "pending") return res.status(409).json({ success: false, message: "This booking request has already been reviewed" });

        if (bookingStatus === "confirmed") {
            const property = await Property.findOneAndUpdate(
                { _id: booking.propertyId, ownerId: req.user.id, approvalStatus: "approved", isAvailable: "Available" },
                { $set: { isAvailable: "Booked" } }, { new: true }
            );
            if (!property) return res.status(409).json({ success: false, message: "Property is not approved or is no longer available" });
            reservedPropertyId = property._id;
            booking.paymentAmount = calculateRentalAmount(booking.startDate, booking.endDate, property.propertyAmt, property.pricePeriod);
            booking.paymentStatus = "unpaid";
        }

        booking.bookingStatus = bookingStatus;
        booking.bookingStatusUpdatedAt = new Date();
        booking.bookingStatusUpdatedBy = req.user.id;
        await booking.save();
        return res.status(200).json({ success: true, message: bookingStatus === "confirmed" ? "Booking accepted" : "Booking rejected", booking });
    } catch (error) {
        if (reservedPropertyId) await Property.findOneAndUpdate({ _id: reservedPropertyId, isAvailable: "Booked" }, { $set: { isAvailable: "Available" } }).catch(() => {});
        console.error("Update owner booking error:", error);
        return res.status(500).json({ success: false, message: error.message || "Failed to update booking" });
    }
};
