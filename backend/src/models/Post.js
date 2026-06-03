const mongoose = require("mongoose");

// Embedded comment sub-schema
const commentSchema = new mongoose.Schema(
  {
    user:     { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    username: { type: String, required: true },
    text:     { type: String, required: true, maxlength: 500, trim: true },
  },
  { timestamps: true }
);

// Collection: "posts"
const postSchema = new mongoose.Schema(
  {
    author:        { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    username:      { type: String, required: true },
    content:       { type: String, maxlength: 1000, trim: true, default: "" },
    imageUrl:      { type: String, default: "" },       // Cloudinary URL
    imagePublicId: { type: String, default: "" },       // Cloudinary ID for deletion
    // Array of user IDs who liked this post
    likes:    [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    comments: [commentSchema],
  },
  { timestamps: true }
);

// Index for efficient newest-first feed queries
postSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Post", postSchema);
