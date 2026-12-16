
const User = require("../models/UserSchema");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const generateToken = (id) => {
    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

// Register new user
exports.register = async (req, res) => {
    try {
        const { name, nik, email, password, phone, type } = req.body;

        if (!name || !nik || !email || !password || !phone) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedNik = nik.trim();

        if (!/^\d{16}$/.test(normalizedNik)) {
            return res.status(400).json({
                success: false,
                message: "NIK must contain exactly 16 digits"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters"
            });
        }

        if (type && !["renter", "owner"].includes(type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid account type"
            });
        }

        const existingUser = await User.findOne({
            $or: [
                { email: normalizedEmail },
                { nik: normalizedNik }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email or NIK is already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: name.trim(),
            nik: normalizedNik,
            email: normalizedEmail,
            password: hashedPassword,
            phone: phone.trim(),
            type: type || "renter",
            approvalStatus: "pending"
        });

        res.status(201).json({
            success: true,
            message: "Registration submitted. Please wait for admin approval.",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                type: user.type,
                approvalStatus: user.approvalStatus,
                granted: user.granted,
                accessStatus: user.accessStatus
            }
        });

    } catch (error) {
        console.error("Registration error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email or NIK is already registered"
            });
        }

        res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
};

// Login user
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        if (user.type !== "admin" && user.accessStatus === "suspended") {
            return res.status(403).json({ success: false, message: user.accessReason || "Your account access has been suspended by the administrator." });
        }

        if (user.type !== "admin" && user.approvalStatus !== "approved") {
            return res.status(403).json({
                success: false,
                message: user.approvalStatus === "rejected"
                    ? "Your registration was rejected"
                    : "Your account is waiting for admin approval"
            });
        }

        if (user.type === "owner" && user.granted !== "granted") {
            return res.status(403).json({ success: false, message: "Your registration has been approved, but Owner access is still awaiting admin activation." });
        }

        const token = generateToken(user._id);

        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                type: user.type,
                approvalStatus: user.approvalStatus,
                granted: user.granted,
                accessStatus: user.accessStatus
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
};
