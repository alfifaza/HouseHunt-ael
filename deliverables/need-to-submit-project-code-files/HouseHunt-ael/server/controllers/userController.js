
const Property = require("../models/PropertySchema");
const Booking = require("../models/BookingSchema");
const Review = require("../models/ReviewSchema");
const mongoose = require("mongoose");
const QRCode = require("qrcode");
const { calculateRentalAmount, getRentalDuration } = require("../utils/rental");

// ==========================================
// GET ALL APPROVED AND AVAILABLE PROPERTIES
// ==========================================
exports.getAllProperties = async (req, res) => {
    try {
        const properties = await Property.find({
            isAvailable: "Available",
            approvalStatus: "approved"
        }).populate("ownerId", "name email phone");

        res.status(200).json({
            success: true,
            properties
        });
    } catch (error) {
        console.error("Get properties error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch properties"
        });
    }
};

// ==========================================
// GET PROPERTY DETAILS
// ==========================================
exports.getPropertyDetails = async (req, res) => {
    try {
        const propertyId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(propertyId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid property ID"
            });
        }

        const property = await Property.findById(propertyId)
            .populate("ownerId", "name email phone");

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found"
            });
        }

        if (property.approvalStatus !== "approved") {
            return res.status(404).json({
                success: false,
                message: "Property is not available"
            });
        }

        res.status(200).json({
            success: true,
            property
        });
    } catch (error) {
        console.error("Get property details error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch property details"
        });
    }
};

// ==========================================
// CREATE RENTAL BOOKING REQUEST
// ==========================================
exports.createBooking = async (req, res) => {
    try {
        const { startDate, endDate, message } = req.body;
        const propertyId = req.params.propertyId;

        if (!mongoose.Types.ObjectId.isValid(propertyId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid property ID"
            });
        }

        if (!startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: "Start date and end date are required"
            });
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (
            Number.isNaN(start.getTime()) ||
            Number.isNaN(end.getTime())
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking date"
            });
        }

        if (end <= start) {
            return res.status(400).json({ success: false, message: "End date must be after start date" });
        }

        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);

        if (start < today) {
            return res.status(400).json({
                success: false,
                message: "Booking date cannot be in the past"
            });
        }

        if (
            message !== undefined &&
            typeof message !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking message"
            });
        }

        if (message && message.length > 500) {
            return res.status(400).json({
                success: false,
                message: "Message cannot exceed 500 characters"
            });
        }

        const property = await Property.findById(propertyId);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found"
            });
        }

        if (property.approvalStatus !== "approved") {
            return res.status(400).json({
                success: false,
                message: "Property has not been approved by admin"
            });
        }

        if (property.isAvailable !== "Available") {
            return res.status(400).json({
                success: false,
                message: "Property is currently unavailable"
            });
        }

        try {
            getRentalDuration(startDate, endDate, property.pricePeriod);
        } catch (dateError) {
            return res.status(400).json({ success: false, message: dateError.message });
        }

        if (property.ownerId.toString() === req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You cannot book your own property"
            });
        }

        // Check overlapping booking by the same renter
        const existingBooking = await Booking.findOne({
            propertyId: property._id,
            userId: req.user.id,
            bookingStatus: {
                $in: ["pending", "confirmed"]
            },
            startDate: { $lt: end },
            endDate: { $gt: start }
        });

        if (existingBooking) {
            return res.status(409).json({
                success: false,
                message: "You already have an active booking for this period"
            });
        }

        // Check overlapping confirmed booking
        const confirmedBooking = await Booking.findOne({
            propertyId: property._id,
            bookingStatus: "confirmed",
            startDate: { $lt: end },
            endDate: { $gt: start }
        });

        if (confirmedBooking) {
            return res.status(409).json({
                success: false,
                message: "Property already has a confirmed booking during this period"
            });
        }

        const booking = await Booking.create({
            propertyId: property._id,
            ownerId: property.ownerId,
            userId: req.user.id,
            userName: req.user.name,
            userContact: req.user.phone,
            startDate: start,
            endDate: end,
            paymentAmount: calculateRentalAmount(startDate, endDate, property.propertyAmt, property.pricePeriod),
            message: message ? message.trim() : ""
        });

        res.status(201).json({
            success: true,
            message: "Rental request submitted successfully",
            booking
        });
    } catch (error) {
        console.error("Create booking error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to create booking"
        });
    }
};

// ==========================================
// GET RENTER BOOKING HISTORY
// ==========================================
exports.getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({
            userId: req.user.id
        })
            .populate("propertyId")
            .populate("ownerId", "name email phone")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            bookings
        });
    } catch (error) {
        console.error("Get booking history error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch booking history"
        });
    }
};

// ==========================================
// GENERATE SIMULATION PAYMENT QR
// ==========================================
exports.getSimulationPaymentQR = async (req, res) => {
    try {
        const bookingId = req.params.bookingId;

        if (!mongoose.Types.ObjectId.isValid(bookingId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        const booking = await Booking.findOne({
            _id: bookingId,
            userId: req.user.id
        }).populate("propertyId");

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        if (booking.bookingStatus !== "confirmed") {
            return res.status(400).json({
                success: false,
                message: "Booking must be confirmed before payment"
            });
        }

        if (
            booking.paymentStatus === "paid" ||
            booking.paymentStatus === "pending_verification"
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment has already been submitted or verified"
            });
        }

        const amount = Number(booking.paymentAmount);

        if (!Number.isFinite(amount) || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Payment amount has not been set for this booking"
            });
        }

        // QR simulasi, bukan QRIS asli
        const transactionData = [
            "HOUSEHUNT-SIMULATION",
            `BOOKING:${booking._id}`,
            `AMOUNT:${amount}`,
            "CURRENCY:USD",
            `RENTER:${booking.userId}`
        ].join("|");

        const qrImage = await QRCode.toDataURL(transactionData, {
            errorCorrectionLevel: "H",
            type: "image/png",
            width: 400,
            margin: 2,
            color: {
                dark: "#000000",
                light: "#FFFFFF"
            }
        });

        res.status(200).json({
            success: true,
            message: "Simulation QR generated successfully",
            payment: {
                bookingId: booking._id,
                amount,
                currency: "USD",
                paymentStatus: booking.paymentStatus,
                qrImage,
                transactionData,
                simulation: true
            }
        });
    } catch (error) {
        console.error("Generate simulation QR error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to generate simulation QR"
        });
    }
};

// ==========================================
// SUBMIT PAYMENT PROOF
// ==========================================
exports.submitPaymentProof = async (req, res) => {
    try {
        const bookingId = req.params.bookingId;

        if (!mongoose.Types.ObjectId.isValid(bookingId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Payment proof image is required"
            });
        }

        const booking = await Booking.findOne({
            _id: bookingId,
            userId: req.user.id
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        if (booking.bookingStatus !== "confirmed") {
            return res.status(400).json({
                success: false,
                message: "Payment can only be submitted for confirmed bookings"
            });
        }

        if (
            booking.paymentStatus === "pending_verification" ||
            booking.paymentStatus === "paid"
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment has already been submitted or verified"
            });
        }

        if (
            !Number.isFinite(Number(booking.paymentAmount)) ||
            Number(booking.paymentAmount) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment amount has not been set for this booking"
            });
        }

        booking.paymentProofPath =
            `private-uploads/payments/${req.file.filename}`;

        booking.paymentStatus = "pending_verification";
        booking.paymentSubmittedAt = new Date();
        booking.paymentStatusUpdatedAt = null;
        booking.paymentStatusUpdatedBy = null;
        booking.paymentRejectionReason = "";
        booking.paymentVerifiedAt = null;
        booking.paymentVerifiedBy = null;

        await booking.save();

        res.status(200).json({
            success: true,
            message: "Payment proof submitted successfully. Waiting for admin verification.",
            booking: {
                _id: booking._id,
                paymentStatus: booking.paymentStatus,
                paymentAmount: booking.paymentAmount,
                paymentSubmittedAt: booking.paymentSubmittedAt
            }
        });
    } catch (error) {
        console.error("Submit payment proof error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to submit payment proof"
        });
    }
};

// ==========================================
// CREATE PROPERTY REVIEW
// ==========================================
exports.createReview = async (req, res) => {
    try {
        const { rating, review } = req.body;
        const bookingId = req.params.bookingId;

        if (!mongoose.Types.ObjectId.isValid(bookingId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        const numericRating = Number(rating);

        if (
            !Number.isInteger(numericRating) ||
            numericRating < 1 ||
            numericRating > 5
        ) {
            return res.status(400).json({
                success: false,
                message: "Rating must be between 1 and 5 stars"
            });
        }

        if (
            typeof review !== "string" ||
            review.trim().length < 3 ||
            review.trim().length > 1000
        ) {
            return res.status(400).json({
                success: false,
                message: "Review must contain 3 to 1000 characters"
            });
        }

        const booking = await Booking.findOne({
            _id: bookingId,
            userId: req.user.id
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        if (
            booking.bookingStatus !== "confirmed" ||
            booking.paymentStatus !== "paid"
        ) {
            return res.status(403).json({
                success: false,
                message: "You can only review bookings with verified payments"
            });
        }

        const existingReview = await Review.findOne({
            bookingId: booking._id
        });

        if (existingReview) {
            return res.status(409).json({
                success: false,
                message: "You have already reviewed this booking"
            });
        }

        const newReview = await Review.create({
            propertyId: booking.propertyId,
            bookingId: booking._id,
            userId: req.user.id,
            userName: req.user.name,
            rating: numericRating,
            review: review.trim()
        });

        res.status(201).json({
            success: true,
            message: "Your review has been submitted successfully",
            review: newReview
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You have already reviewed this booking"
            });
        }

        console.error("Create review error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to submit review"
        });
    }
};

// ==========================================
// GET PROPERTY REVIEWS
// ==========================================
exports.getPropertyReviews = async (req, res) => {
    try {
        const propertyId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(propertyId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid property ID"
            });
        }

        const property = await Property.findById(propertyId);

        if (!property || property.approvalStatus !== "approved") {
            return res.status(404).json({
                success: false,
                message: "Property not found"
            });
        }

        const reviews = await Review.find({
            propertyId
        })
            .populate("userId", "name")
            .sort({ createdAt: -1 });

        const totalReviews = reviews.length;

        const averageRating = totalReviews > 0
            ? Number(
                (
                    reviews.reduce((total, item) => total + item.rating, 0) /
                    totalReviews
                ).toFixed(1)
            )
            : 0;

        res.status(200).json({
            success: true,
            totalReviews,
            averageRating,
            reviews
        });

    } catch (error) {
        console.error("Get property reviews error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch property reviews"
        });
    }
};
