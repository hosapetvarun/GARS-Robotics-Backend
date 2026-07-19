const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const dotenv = require("dotenv");

dotenv.config();

const contactRoutes = require("./routes/contactRoutes");

const app = express();

// ------------------------------------------------------------------
// 1. SECURITY HEADERS (Helmet) – but allow preflight to work
// ------------------------------------------------------------------
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" } // optional, helps with some resources
}));

// ------------------------------------------------------------------
// 2. CORS – MUST BE BEFORE any route or middleware that uses req.body
// ------------------------------------------------------------------
const allowedOrigins = [
    "http://127.0.0.1:5500",
    "http://localhost:5500",
    "https://hosapetvarun.github.io"
];

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl)
        if (!origin) return callback(null, true);
        if (allowedOrigins.indexOf(origin) !== -1) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
    optionsSuccessStatus: 200 // Some legacy browsers (IE11, various SmartTVs) choke on 204
}));

// Explicitly handle OPTIONS preflight requests (optional, but good practice)
app.options("*", cors());

// ------------------------------------------------------------------
// 3. PARSE JSON & URLENCODED
// ------------------------------------------------------------------
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ------------------------------------------------------------------
// 4. RATE LIMITER
// ------------------------------------------------------------------
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    },
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false,  // Disable the `X-RateLimit-*` headers
});

app.use(limiter);

// ------------------------------------------------------------------
// 5. HEALTH CHECK / HOME ROUTE
// ------------------------------------------------------------------
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "🚀 Gars Robotics Backend is running successfully!"
    });
});

// ------------------------------------------------------------------
// 6. CONTACT API ROUTES
// ------------------------------------------------------------------
app.use("/api/contact", contactRoutes);

// ------------------------------------------------------------------
// 7. 404 HANDLER
// ------------------------------------------------------------------
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// ------------------------------------------------------------------
// 8. GLOBAL ERROR HANDLER (optional but recommended)
// ------------------------------------------------------------------
app.use((err, req, res, next) => {
    console.error("Server Error:", err.stack);
    res.status(500).json({
        success: false,
        message: "Something went wrong on the server."
    });
});

// ------------------------------------------------------------------
// 9. START SERVER
// ------------------------------------------------------------------
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});