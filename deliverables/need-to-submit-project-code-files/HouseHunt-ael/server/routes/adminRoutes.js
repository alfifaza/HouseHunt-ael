
const express = require("express");
const router = express.Router();

const {
    getAllUsers,
    updateOwnerApproval,
    getAllProperties,
    updatePropertyApproval,
    getAllBookings,
    updateUserAccess,
    updateBookingStatus,
    updatePaymentStatus,
    getPaymentProof
} = require("../controllers/adminController");

const { protect, adminOnly } = require("../middlewares/authMiddleware");

// All admin routes require authentication and admin access
router.use(protect, adminOnly);

// User management
router.get("/users", getAllUsers);
router.put("/users/:id/access", updateUserAccess);

// Owner approval
router.put("/owners/:id/approval", updateOwnerApproval);

// Property management
router.get("/properties", getAllProperties);
router.put("/properties/:id/approval", updatePropertyApproval);

// Booking management
router.get("/bookings", getAllBookings);
router.put("/bookings/:id/status", updateBookingStatus);

// Payment verification
router.put("/bookings/:id/payment", updatePaymentStatus);
router.get("/bookings/:id/payment-proof", getPaymentProof);

module.exports = router;
