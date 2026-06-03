const express = require("express");
const { body } = require("express-validator");
const { signup, login, getMe } = require("../controllers/authController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.post("/signup", [
  body("username").trim().isLength({ min: 3, max: 20 })
    .withMessage("Username must be 3–20 characters")
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage("Username: letters, numbers, underscores only"),
  body("email").isEmail().withMessage("Valid email required").normalizeEmail(),
  body("password").isLength({ min: 6 }).withMessage("Password min 6 characters"),
], signup);

router.post("/login", [
  body("email").isEmail().withMessage("Valid email required").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
], login);

router.get("/me", protect, getMe);

module.exports = router;
