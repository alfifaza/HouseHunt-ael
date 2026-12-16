const express = require("express");
const router = express.Router();
const { getPendingUsers, updateUserApproval } = require("../controllers/registrationController");
const { protect, adminOnly } = require("../middlewares/authMiddleware");

router.get("/pending", protect, adminOnly, getPendingUsers);
router.put("/:id/approval", protect, adminOnly, updateUserApproval);

module.exports = router;