
const jwt = require("jsonwebtoken");
const User = require("../models/UserSchema");

// Verify JWT token and check user access
exports.protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found"
            });
        }

        // Block suspended non-admin accounts
        if (user.type !== "admin" && user.accessStatus === "suspended") {
            return res.status(403).json({
                success: false,
                message: "Akses akun Anda telah dicabut oleh admin."
            });
        }

        req.user = {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            phone: user.phone,
            type: user.type,
            granted: user.granted,
            approvalStatus: user.approvalStatus,
            accessStatus: user.accessStatus
        };

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

// Admin access
exports.adminOnly = (req, res, next) => {
    if (req.user.type !== "admin") {
        return res.status(403).json({
            success: false,
            message: "Admin access only"
        });
    }

    next();
};

// Approved owner access
exports.ownerOnly = (req, res, next) => {
    if (req.user.type !== "owner") {
        return res.status(403).json({
            success: false,
            message: "Owner access only"
        });
    }

    if (req.user.granted !== "granted") {
        return res.status(403).json({
            success: false,
            message: "Your owner account is awaiting admin approval"
        });
    }

    next();
};

// Approved renter access
exports.renterOnly = (req, res, next) => {
    if (req.user.type !== "renter") {
        return res.status(403).json({
            success: false,
            message: "Renter access only"
        });
    }

    if (req.user.approvalStatus !== "approved") {
        return res.status(403).json({
            success: false,
            message: "Your renter account is awaiting admin approval"
        });
    }

    next();
};
