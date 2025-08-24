const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const routes = require("./routes");

const app = express();

app.use(express.json());
app.use(cors());
app.use(morgan("dev"));

// Base API routes
app.use("/api", routes);

// Health check

app.get("/health", (req, res) => res.send("EMS Backend is running"));

// Error handler (should be last)
const errorHandler = require("./middlewares/errorHandler");
app.use(errorHandler);

module.exports = app;
