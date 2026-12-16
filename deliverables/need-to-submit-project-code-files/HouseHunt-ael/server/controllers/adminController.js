
const User = require("../models/UserSchema");
const Property = require("../models/PropertySchema");
const Booking = require("../models/BookingSchema");
const path = require("path");
const { calculateRentalAmount } = require("../utils/rental");
const crypto = require("crypto");

// Get all users
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password");

        res.status(200).json({
            success: true,
            users
        });
    } catch (error) {
        console.error("Get users error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch users"
        });
    }
};

// Approve or reject owner registration
exports.updateOwnerApproval = async (req, res) => {
    try {
        const { granted } = req.body;

        if (!["granted", "ungranted"].includes(granted)) {
            return res.status(400).json({
                success: false,
                message: "Invalid approval status"
            });
        }

        const owner = await User.findOne({
            _id: req.params.id,
            type: "owner"
        });

        if (!owner) {
            return res.status(404).json({
                success: false,
                message: "Owner not found"
            });
        }

        if (granted === "granted" && owner.approvalStatus !== "approved") {
            return res.status(400).json({ success: false, message: "Approve the owner's registration before granting access" });
        }
        owner.granted = granted;
        await owner.save();

        res.status(200).json({
            success: true,
            message: "Owner approval updated",
            owner: {
                id: owner._id,
                granted: owner.granted
            }
        });
    } catch (error) {
        console.error("Owner approval error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update owner approval"
        });
    }
};

// Activate or suspend user access
exports.updateUserAccess = async (req, res) => {
    try {
        const { accessStatus, accessReason = "" } = req.body;

        if (!["active", "suspended"].includes(accessStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid access status"
            });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.type === "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin account access cannot be changed here"
            });
        }

        user.accessStatus = accessStatus;
        user.accessReason = accessStatus === "suspended"
            ? String(accessReason).trim()
            : "";

        user.accessUpdatedAt = new Date();
        user.accessUpdatedBy = req.user.id;

        await user.save();

        res.status(200).json({
            success: true,
            message: accessStatus === "active"
                ? "User access has been activated"
                : "User access has been suspended",
            user: {
                id: user._id,
                name: user.name,
                accessStatus: user.accessStatus,
                accessReason: user.accessReason,
                accessUpdatedAt: user.accessUpdatedAt
            }
        });
    } catch (error) {
        console.error("Update user access error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update user access"
        });
    }
};

// Get all properties
exports.getAllProperties = async (req, res) => {
    try {
        const properties = await Property.find()
            .populate("ownerId", "name email");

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

// Admin approves or rejects property
exports.updatePropertyApproval = async (req, res) => {
    try {
        const { approvalStatus, rejectionReason = "" } = req.body;

        if (!["approved", "rejected"].includes(approvalStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid property approval status"
            });
        }

        const property = await Property.findById(req.params.id);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found"
            });
        }

        if (property.approvalStatus !== "pending") {
            return res.status(400).json({
                success: false,
                message: "Only pending properties can be reviewed"
            });
        }

        if (
            approvalStatus === "rejected" &&
            !String(rejectionReason).trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Rejection reason is required"
            });
        }

        property.approvalStatus = approvalStatus;
        property.rejectionReason = approvalStatus === "rejected"
            ? String(rejectionReason).trim()
            : "";

        property.reviewedBy = req.user.id;
        property.reviewedAt = new Date();
        if (approvalStatus === "rejected") {
            const activeConfirmed = await Booking.exists({
                propertyId: property._id,
                bookingStatus: "confirmed",
                paymentStatus: { $ne: "refunded" }
            });
            if (!activeConfirmed) property.isAvailable = "Available";
        }

        await property.save();

        res.status(200).json({
            success: true,
            message: approvalStatus === "approved"
                ? "Property approved successfully"
                : "Property rejected successfully",
            property
        });
    } catch (error) {
        console.error("Update property approval error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update property approval"
        });
    }
};

// Get all bookings
exports.getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate("propertyId")
            .populate("ownerId", "name email")
            .populate("userId", "name email");

        res.status(200).json({
            success: true,
            bookings
        });
    } catch (error) {
        console.error("Get bookings error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch bookings"
        });
    }
};

// Admin approves or rejects booking
exports.updateBookingStatus = async (req, res) => {
    let claimedPropertyId = null;

    try {
        const { bookingStatus, rejectionReason = "" } = req.body;

        if (!["confirmed", "rejected"].includes(bookingStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking status"
            });
        }

        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        if (booking.bookingStatus !== "pending") {
            return res.status(400).json({
                success: false,
                message: "Only pending bookings can be reviewed"
            });
        }

        if (
            bookingStatus === "rejected" &&
            !String(rejectionReason).trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Rejection reason is required"
            });
        }

        if (bookingStatus === "confirmed") {
            const property = await Property.findById(booking.propertyId);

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

            const paymentAmount = calculateRentalAmount(
                booking.startDate,
                booking.endDate,
                property.propertyAmt,
                property.pricePeriod
            );

            if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid payment amount"
                });
            }

            // Atomically reserve the property to prevent double booking
            const claimedProperty = await Property.findOneAndUpdate(
                {
                    _id: property._id,
                    isAvailable: "Available",
                    approvalStatus: "approved"
                },
                {
                    $set: {
                        isAvailable: "Booked"
                    }
                },
                {
                    new: true
                }
            );

            if (!claimedProperty) {
                return res.status(409).json({
                    success: false,
                    message: "This property is no longer available"
                });
            }

            claimedPropertyId = claimedProperty._id;

            booking.paymentAmount = paymentAmount;
            booking.paymentStatus = "unpaid";
            booking.paymentDueAt = null;
            booking.paymentProofPath = null;
            booking.paymentSubmittedAt = null;
            booking.paymentVerifiedAt = null;
            booking.paymentVerifiedBy = null;
            booking.paymentRejectionReason = "";
        }

        booking.bookingStatus = bookingStatus;
        booking.bookingStatusUpdatedAt = new Date();
        booking.bookingStatusUpdatedBy = req.user.id;

        booking.bookingRejectionReason = bookingStatus === "rejected"
            ? String(rejectionReason).trim()
            : "";

        if (bookingStatus === "rejected") {
            const activeConfirmed = await Booking.exists({
                propertyId: booking.propertyId,
                _id: { $ne: booking._id },
                bookingStatus: "confirmed",
                paymentStatus: { $ne: "refunded" }
            });
            if (!activeConfirmed) {
                await Property.findByIdAndUpdate(booking.propertyId, { $set: { isAvailable: "Available" } });
            }
        }

        await booking.save();

        res.status(200).json({
            success: true,
            message: bookingStatus === "confirmed"
                ? "Booking approved successfully"
                : "Booking rejected successfully",
            booking
        });
    } catch (error) {
        console.error("Update booking status error:", error);

        // Release the property if booking save failed after reservation
        if (claimedPropertyId) {
            try {
                await Property.findOneAndUpdate(
                    {
                        _id: claimedPropertyId,
                        isAvailable: "Booked"
                    },
                    {
                        $set: {
                            isAvailable: "Available"
                        }
                    }
                );
            } catch (rollbackError) {
                console.error("Property availability rollback error:", rollbackError);
            }
        }

        res.status(500).json({
            success: false,
            message: error.message || "Failed to update booking status"
        });
    }
};

// Admin verifies or rejects payment
exports.updatePaymentStatus = async (req, res) => {
    try {
        const { paymentStatus, rejectionReason = req.body.paymentRejectionReason || "" } = req.body;

        if (!["paid", "rejected"].includes(paymentStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment status"
            });
        }

        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        if (booking.bookingStatus !== "confirmed") {
            return res.status(400).json({
                success: false,
                message: "Only approved bookings can have their payment reviewed"
            });
        }

        if (booking.paymentStatus !== "pending_verification") {
            return res.status(400).json({
                success: false,
                message: "Payment is not awaiting verification"
            });
        }

        if (!booking.paymentProofPath) {
            return res.status(400).json({
                success: false,
                message: "Payment proof has not been uploaded"
            });
        }

        if (
            paymentStatus === "rejected" &&
            !String(rejectionReason).trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment rejection reason is required"
            });
        }

        booking.paymentStatus = paymentStatus;
        booking.paymentStatusUpdatedAt = new Date();
        booking.paymentStatusUpdatedBy = req.user.id;

        if (paymentStatus === "paid") {
            // Issue a unique handover/access reference only after admin verifies payment.
            if (!booking.accessCode) booking.accessCode = `HH-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;
            booking.accessCodeIssuedAt = new Date();
            booking.paymentVerifiedAt = new Date();
            booking.paymentVerifiedBy = req.user.id;
            booking.paymentRejectionReason = "";
        } else {
            booking.accessCode = "";
            booking.accessCodeIssuedAt = null;
            booking.paymentVerifiedAt = null;
            booking.paymentVerifiedBy = null;
            booking.paymentRejectionReason = String(rejectionReason).trim();
        }

        await booking.save();

        res.status(200).json({
            success: true,
            message: paymentStatus === "paid"
                ? "Payment verified successfully"
                : "Payment rejected successfully",
            booking
        });
    } catch (error) {
        console.error("Update payment status error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update payment status"
        });
    }
};


// Serve payment proof only to authenticated administrators.
exports.getPaymentProof = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id).select("paymentProofPath");
        if (!booking || !booking.paymentProofPath) return res.status(404).json({ success: false, message: "Payment proof not found" });
        const filename = path.basename(booking.paymentProofPath);
        const proofPath = path.join(__dirname, "..", "private-uploads", "payments", filename);
        return res.sendFile(proofPath, (error) => {
            if (error && !res.headersSent) res.status(404).json({ success: false, message: "Payment proof file is unavailable" });
        });
    } catch (error) {
        console.error("Get payment proof error:", error);
        return res.status(500).json({ success: false, message: "Failed to retrieve payment proof" });
    }
};
