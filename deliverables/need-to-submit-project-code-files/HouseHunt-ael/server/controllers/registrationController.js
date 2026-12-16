
const User = require("../models/UserSchema");

exports.getPendingUsers = async (req, res) => {
    try {
        const users = await User.find({
            approvalStatus: "pending",
            type: { $ne: "admin" }
        })
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            users
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch pending registrations"
        });
    }
};

exports.updateUserApproval = async (req, res) => {
    try {
        const { approvalStatus } = req.body;

        if (!["approved", "rejected"].includes(approvalStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid approval status"
            });
        }

        const user = await User.findOne({
            _id: req.params.id,
            type: { $ne: "admin" }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.approvalStatus !== "pending") {
            return res.status(400).json({
                success: false,
                message: "Registration has already been reviewed"
            });
        }

        user.approvalStatus = approvalStatus;

        await user.save();

        res.status(200).json({
            success: true,
            message: "User approval updated",
            user: {
                id: user._id,
                name: user.name,
                approvalStatus: user.approvalStatus
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update user approval"
        });
    }
};
