require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db.config");

const port = process.env.PORT || 3000;

// TODO: UNCAUGHT EXCEPTIONS

// connect DB then start server
const startServer = async () => {
  try {
    await connectDB();

    app.listen(port, () => {
      console.log(`Server running on port: ${port}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
};

startServer();

// TODO: UNHANDLED REJECTION
