const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Register (for users)
exports.register = async (req, res) => {
  const { username, email, password, name } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ username, email, password: hashedPassword, name, role: 'user' });
    await user.save();

    res.json({ message: "User registered successfully" });
  } catch (err) {
    res.status(500).json({ message: "Registration failed" });
  }
};

// Login (for both user and admin)
exports.login = async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await User.findOne({ username });

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user._id, role: user.role, name: user.name }, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.json({ message: "Login successful", token, role: user.role, name: user.name });
  } catch (err) {
    res.status(500).json({ message: "Login failed" });
  }
};

// Admin login (hardcoded for simplicity, but verified)
exports.adminLogin = async (req, res) => {
  console.log("Admin login attempt:", req.body);
  const { username, password } = req.body;

  if (username === "admin" && password === "admin123") {
    const token = jwt.sign({ role: 'admin', name: 'Admin' }, process.env.JWT_SECRET, { expiresIn: '1h' });
    console.log("Admin login successful, token generated");
    res.json({ message: "Admin login successful", token, role: 'admin', name: 'Admin' });
  } else {
    console.log("Admin login failed: invalid credentials");
    res.status(401).json({ message: "Invalid admin credentials" });
  }
};