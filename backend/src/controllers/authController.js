const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");
const User = require("../models/User");

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// POST /api/auth/signup
const signup = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  const { username, email, password } = req.body;
  try {
    if (await User.findOne({ email }))
      return res.status(409).json({ message: "Email already in use" });
    if (await User.findOne({ username }))
      return res.status(409).json({ message: "Username already taken" });

    const user = await User.create({ username, email, password });
    res.status(201).json({
      message: "Account created successfully",
      user: { _id: user._id, username: user.username, email: user.email },
      token: generateToken(user._id),
    });
  } catch (err) {
    console.error("Signup error:", err.message);
    res.status(500).json({ message: "Server error during signup" });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ message: "Invalid email or password" });

    res.json({
      message: "Login successful",
      user: { _id: user._id, username: user.username, email: user.email },
      token: generateToken(user._id),
    });
  } catch (err) {
    console.error("Login error:", err.message);
    res.status(500).json({ message: "Server error during login" });
  }
};

// GET /api/auth/me
const getMe = (req, res) => res.json({ user: req.user });

module.exports = { signup, login, getMe };
