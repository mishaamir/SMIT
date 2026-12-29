
require("dotenv").config();

const express = require("express");
const path = require("path");
const helmet = require("helmet");
const cors = require("cors");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const studentRoutes = require("./routes/studentRoutes");
const adminRoutes = require("./routes/adminRoutes");


const app = express();


// Security Middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            "img-src": [
                "'self'",
                "data:",
                "blob:",
                "https://res.cloudinary.com"
            ]
        }
    }
}));


// CORS Configuration
app.use(cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));


// Body Parser Middleware
app.use(express.json({
    limit: "10kb"
}));


// Serve Static Files
app.use(express.static(path.join(__dirname, "public")));


// Health Check Route
app.get("/api/health", (req, res) => {
    res.json({
        message: "Student Management API is running"
    });
});


// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/admin", adminRoutes);


// Handle Unknown Routes
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});


// Handle Upload and Server Errors
app.use((error, req, res, next) => {

    if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
            message: "Image must not exceed 2 MB"
        });
    }

    if (error.message === "Only JPG, JPEG and PNG images are allowed") {
        return res.status(400).json({
            message: error.message
        });
    }

    console.error(error.message);

    res.status(500).json({
        message: "Something went wrong"
    });
});


// Server Configuration
const PORT = process.env.PORT || 5000;


// Connect Database and Start Server
connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    })
    .catch(error => {
        console.error("Server could not start:", error.message);
        process.exit(1);
    });
