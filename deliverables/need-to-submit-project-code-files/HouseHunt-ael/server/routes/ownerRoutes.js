
const express = require("express");
const router = express.Router();

const {
    addProperty,
    getMyProperties,
    updateProperty,
    deleteProperty,
    getOwnerBookings,
    updateOwnerBookingStatus
} = require("../controllers/ownerController");

const { protect, ownerOnly } = require("../middlewares/authMiddleware");
const upload = require("../middlewares/uploadMiddleware");
const messages = require("../controllers/messageController");

router.get("/messages", protect, ownerOnly, messages.getOwnerConversations);
router.get("/properties/:propertyId/messages", protect, ownerOnly, messages.getConversation);
router.post("/properties/:propertyId/messages", protect, ownerOnly, messages.sendMessage);

// Mengajukan properti
router.post(
    "/properties",
    protect,
    ownerOnly,
    upload.single("propertyImage"),
    addProperty
);

// Melihat properti milik Owner
router.get(
    "/properties",
    protect,
    ownerOnly,
    getMyProperties
);

// Mengedit properti
router.put(
    "/properties/:id",
    protect,
    ownerOnly,
    upload.single("propertyImage"),
    updateProperty
);

// Menghapus properti
router.delete(
    "/properties/:id",
    protect,
    ownerOnly,
    deleteProperty
);

// Melihat booking masuk
router.get(
    "/bookings",
    protect,
    ownerOnly,
    getOwnerBookings
);

router.put(
    "/bookings/:id/status",
    protect,
    ownerOnly,
    updateOwnerBookingStatus
);

module.exports = router;
