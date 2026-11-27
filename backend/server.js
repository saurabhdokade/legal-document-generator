
require("dotenv").config();

const express = require("express");
const cors = require("cors");

// Database connection
const db = require("./config/db");

// Routes
const documentRoutes = require("./routes/documentRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use("/api/documents", documentRoutes);

// Test API
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Legal Document API is running"
    });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error("Server Error:", err);

    res.status(500).json({
        success: false,
        message: err.message || "Internal Server Error"
    });
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`API running on http://localhost:${PORT}`);
});
