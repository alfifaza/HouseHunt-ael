
const express = require("express");
const router = express.Router();

const {
    getAllProperties,
    getPropertyDetails,
    createBooking,
    getMyBookings,
    submitPaymentProof,
    getSimulationPaymentQR,
    createReview,
    getPropertyReviews
} = require("../controllers/userController");

const {
    protect,
    renterOnly
} = require("../middlewares/authMiddleware");

const uploadPaymentProof = require("../middlewares/paymentUploadMiddleware");
const messages = require("../controllers/messageController");

router.get("/properties/:propertyId/messages", protect, renterOnly, messages.getConversation);
router.post("/properties/:propertyId/messages", protect, renterOnly, messages.sendMessage);

// Menampilkan semua properti
router.get("/properties", getAllProperties);

// Menampilkan detail properti
router.get("/properties/:id", getPropertyDetails);

// Menampilkan ulasan properti
router.get("/properties/:id/reviews", getPropertyReviews);

// Membuat booking
router.post(
    "/bookings/:propertyId",
    protect,
    renterOnly,
    createBooking
);

// Menampilkan booking milik Renter
router.get(
    "/bookings",
    protect,
    renterOnly,
    getMyBookings
);

// Mengambil QR pembayaran simulasi
router.get(
    "/bookings/:bookingId/payment-qr",
    protect,
    renterOnly,
    getSimulationPaymentQR
);

// Upload bukti pembayaran
router.post(
    "/bookings/:bookingId/payment-proof",
    protect,
    renterOnly,
    uploadPaymentProof.single("paymentProof"),
    submitPaymentProof
);

// Mengirim rating dan ulasan
router.post(
    "/bookings/:bookingId/review",
    protect,
    renterOnly,
    createReview
);

module.exports = router;
