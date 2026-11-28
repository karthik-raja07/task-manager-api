const express = require("express");

const app = express();

const cors = require("cors");

app.use(cors({
    origin: "http://localhost:5173"
}));

app.get("/", (req, res) => {
    res.json({
        message: "Welcome to Task Manager API"
    });
});

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "OK",
        message: "Task Manager API is running"
    });
});
// Import routes
const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");

// Import middleware
const requestLogger = require("./middleware/logger");
const errorHandler = require("./middleware/errorHandler");

// Built-in middleware
app.use(express.json());

// Request logger
app.use(requestLogger);

// Authentication routes
app.use("/auth", authRoutes);

// Task routes
app.use("/tasks", taskRoutes);

// Error handling middleware
app.use(errorHandler);

module.exports = app;