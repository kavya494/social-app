const express = require("express");
const { body } = require("express-validator");
const {
  getFeed, createPost, deletePost,
  toggleLike, addComment, deleteComment,
} = require("../controllers/postController");
const { protect, optionalAuth } = require("../middleware/auth");
const { upload } = require("../middleware/upload");

const router = express.Router();

// Feed — public, optional auth enriches isLiked flag
router.get("/", optionalAuth, getFeed);

// Create post — multipart for image upload
router.post("/", protect, upload.single("image"), [
  body("content").optional().trim()
    .isLength({ max: 1000 }).withMessage("Content max 1000 characters"),
], createPost);

router.delete("/:id", protect, deletePost);

// Like toggle
router.post("/:id/like", protect, toggleLike);

// Comments
router.post("/:id/comments", protect, [
  body("text").trim().notEmpty().withMessage("Comment text required")
    .isLength({ max: 500 }).withMessage("Comment max 500 characters"),
], addComment);

router.delete("/:id/comments/:commentId", protect, deleteComment);

module.exports = router;
