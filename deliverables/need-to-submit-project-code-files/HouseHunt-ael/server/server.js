require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/connect");

const app = express();
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin(origin, callback) {
        // Requests without an Origin header (e.g. local health checks) are allowed.
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new Error("Origin is not allowed by CORS"));
    },
    credentials: true
}));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/registrations", require("./routes/registrationRoutes"));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/owner", require("./routes/ownerRoutes"));
app.use("/api/user", require("./routes/userRoutes"));

app.get("/", (_req, res) => {
    res.status(200).json({ success: true, message: "HouseHunt API is running" });
});

app.use((req, res) => {
    res.status(404).json({ success: false, message: "API endpoint not found" });
});

app.use((error, _req, res, _next) => {
    console.error("Request error:", error.message);
    const status = error.name === "MulterError" || error.message.includes("Only JPG") ? 400 : 500;
    res.status(status).json({
        success: false,
        message: status === 400 ? error.message : "Internal server error"
    });
});

const PORT = Number(process.env.PORT) || 8000;

async function startServer() {
    try {
        if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing in server/.env");
        await connectDB();
        app.listen(PORT, () => console.log(`HouseHunt API running at http://localhost:${PORT}`));
    } catch (error) {
        console.error("HouseHunt startup failed:", error.message);
        process.exit(1);
    }
}

if (require.main === module) startServer();

module.exports = app;
