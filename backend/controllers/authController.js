const User = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

function isDatabaseReady() {
  return mongoose.connection.readyState === 1;
}

function getConfiguredAdminCredentials() {
  return {
    username: process.env.ADMIN_USERNAME,
    password: process.env.ADMIN_PASSWORD
  };
}

function signUserToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
}

exports.register = async (req, res) => {
  const { username, email, password, name } = req.body;

  if (!isDatabaseReady()) {
    return res.status(503).json({ message: "Database is not connected. Please start MongoDB and try again." });
  }

  try {
    const existingUser = await User.findOne({
      $or: [{ username }, { email }]
    });

    if (existingUser) {
      return res.status(409).json({ message: "Username or email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      username,
      email,
      password: hashedPassword,
      name,
      role: "user"
    });

    await user.save();
    res.json({ message: "User registered successfully." });
  } catch (err) {
    res.status(500).json({ message: "Registration failed." });
  }
};

exports.login = async (req, res) => {
  const { username, password } = req.body;

  if (!isDatabaseReady()) {
    return res.status(503).json({ message: "Database is not connected. Please start MongoDB and try again." });
  }

  try {
    const user = await User.findOne({ username });

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const token = signUserToken(user);
    res.json({ message: "Login successful.", token, role: user.role, name: user.name });
  } catch (err) {
    res.status(500).json({ message: "Login failed." });
  }
};

exports.adminLogin = async (req, res) => {
  const { username, password } = req.body;
  const configuredAdmin = getConfiguredAdminCredentials();

  if (
    configuredAdmin.username &&
    configuredAdmin.password &&
    username === configuredAdmin.username &&
    password === configuredAdmin.password
  ) {
    const token = jwt.sign({ role: "admin", name: "Admin" }, process.env.JWT_SECRET, {
      expiresIn: "1h"
    });

    return res.json({
      message: "Admin login successful.",
      token,
      role: "admin",
      name: "Admin"
    });
  }

  if (!isDatabaseReady()) {
    return res.status(401).json({ message: "Invalid admin credentials." });
  }

  try {
    const user = await User.findOne({ username, role: "admin" });

    if (!user) {
      return res.status(401).json({ message: "Invalid admin credentials." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid admin credentials." });
    }

    const token = signUserToken(user);
    res.json({ message: "Admin login successful.", token, role: user.role, name: user.name });
  } catch (err) {
    res.status(500).json({ message: "Admin login failed." });
  }
};
