// 🔹 Load environment variables from the project root
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

console.log("Step 1: Server starting...");

// 🔹 Imports
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

// 🔹 Import Routes
const authRoutes = require("./routes/authRoutes");
const resumeRoutes = require("./routes/resumeRoutes");
const adminRoutes = require("./routes/adminRoutes");

// 🔹 Initialize app
const app = express();

console.log("Step 2: Express initialized");

/* ==============================
   Middlewares
============================== */

app.use(cors());
app.use(express.json());

// Serve uploaded resumes
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Serve frontend
app.use(express.static(path.join(__dirname, "../frontend")));

/* ==============================
   API Routes
============================== */

app.use("/api/auth", authRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/admin", adminRoutes);

/* ==============================
   Default Route
============================== */

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/user-login.html"));
});

/* ==============================
   MongoDB Connection + Server Start
============================== */

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/airesume";

mongoose.connect(MONGO_URI)
.then(() => {
  console.log("MongoDB connected successfully");
  console.log("Step 3: DB connected, starting server...");

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
})
.catch(err => {
  console.error("MongoDB connection error:", err);
});