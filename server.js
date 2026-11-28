// Load environment variables
require("dotenv").config();

// Import Express application
const app = require("./app");

// Import database connection
const connectDB = require("./config/db");

// Port number
const PORT = process.env.PORT || 3000;

// Start application
const startServer = async () => {
    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
    });
};

// Execute function
startServer();