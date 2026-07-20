const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const dotenv = require("dotenv");

dotenv.config();

const contactRoutes = require("./routes/contactRoutes");

const app = express();

// ======================================================
// Railway Fix
// ======================================================
app.set("trust proxy", 1);

// ======================================================
// Security Headers
// ======================================================
app.use(
    helmet({
        crossOriginResourcePolicy: {
            policy: "cross-origin",
        },
    })
);

// ======================================================
// CORS
// ======================================================
const allowedOrigins = [
    "https://garsrobotics.com",
    "https://www.garsrobotics.com",
    "https://hosapetvarun.github.io",
    "http://localhost:5500",
    "http://127.0.0.1:5500",
];

app.use(
    cors({
        origin: function (origin, callback) {
            // Allow requests with no Origin (Postman, curl, mobile apps)
            if (!origin) {
                return callback(null, true);
            }

            if (allowedOrigins.includes(origin)) {
                return callback(null, true);
            }

            console.log("❌ Blocked Origin:", origin);

            return callback(new Error("Not allowed by CORS"));
        },
        methods: ["GET", "POST", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
        credentials: true,
    })
);

// Handle preflight requests
app.options("*", cors());

// ======================================================
// Body Parser
// ======================================================
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ======================================================
// Rate Limiter
// ======================================================
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Please try again later.",
    },
});

app.use(limiter);

// ======================================================
// Health Check
// ======================================================
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "🚀 GARS Robotics Backend is running successfully!",
    });
});

// ======================================================
// API Routes
// ======================================================
app.use("/api/contact", contactRoutes);

// ======================================================
// 404 Handler
// ======================================================
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found",
    });
});

// ======================================================
// Error Handler
// ======================================================
app.use((err, req, res, next) => {
    console.error(err);

    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Internal Server Error",
    });
});

// ======================================================
// Start Server
// ======================================================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});