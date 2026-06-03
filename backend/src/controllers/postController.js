const { validationResult } = require("express-validator");
const Post = require("../models/Post");
const { cloudinary } = require("../middleware/upload");

// Enrich post with computed fields
const enrichPost = (post, userId) => ({
  ...post,
  likesCount: post.likes.length,
  commentsCount: post.comments.length,
  isLiked: userId
    ? post.likes.some((id) => id.toString() === userId.toString())
    : false,
});

// GET /api/posts — paginated feed
const getFeed = async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(20, parseInt(req.query.limit) || 10);
    const skip  = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      Post.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Post.countDocuments(),
    ]);

    const userId = req.user?._id;
    res.json({
      posts: posts.map((p) => enrichPost(p, userId)),
      pagination: {
        page, limit, total,
        totalPages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    });
  } catch (err) {
    console.error("Get feed:", err.message);
    res.status(500).json({ message: "Failed to fetch posts" });
  }
};

// POST /api/posts — create post
const createPost = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  const { content } = req.body;
  const imageUrl      = req.file?.path     || "";
  const imagePublicId = req.file?.filename || "";

  if (!content?.trim() && !imageUrl)
    return res.status(400).json({ message: "Post must have text or an image" });

  try {
    const post = await Post.create({
      author: req.user._id,
      username: req.user.username,
      content: content?.trim() || "",
      imageUrl,
      imagePublicId,
    });
    res.status(201).json({
      message: "Post created",
      post: enrichPost(post.toObject(), req.user._id),
    });
  } catch (err) {
    console.error("Create post:", err.message);
    res.status(500).json({ message: "Failed to create post" });
  }
};

// DELETE /api/posts/:id
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (post.author.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });

    if (post.imagePublicId) await cloudinary.uploader.destroy(post.imagePublicId);
    await post.deleteOne();
    res.json({ message: "Post deleted" });
  } catch (err) {
    console.error("Delete post:", err.message);
    res.status(500).json({ message: "Failed to delete post" });
  }
};

// POST /api/posts/:id/like — toggle like
const toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const uid = req.user._id.toString();
    const idx = post.likes.findIndex((id) => id.toString() === uid);
    if (idx === -1) post.likes.push(req.user._id);
    else post.likes.splice(idx, 1);

    await post.save();
    res.json({
      likesCount: post.likes.length,
      isLiked: idx === -1,
    });
  } catch (err) {
    console.error("Toggle like:", err.message);
    res.status(500).json({ message: "Failed to update like" });
  }
};

// POST /api/posts/:id/comments — add comment
const addComment = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    post.comments.push({
      user: req.user._id,
      username: req.user.username,
      text: req.body.text.trim(),
    });
    await post.save();

    const newComment = post.comments[post.comments.length - 1];
    res.status(201).json({
      comment: newComment,
      commentsCount: post.comments.length,
    });
  } catch (err) {
    console.error("Add comment:", err.message);
    res.status(500).json({ message: "Failed to add comment" });
  }
};

// DELETE /api/posts/:id/comments/:commentId
const deleteComment = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const comment = post.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found" });
    if (comment.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });

    comment.deleteOne();
    await post.save();
    res.json({ message: "Comment deleted", commentsCount: post.comments.length });
  } catch (err) {
    console.error("Delete comment:", err.message);
    res.status(500).json({ message: "Failed to delete comment" });
  }
};

module.exports = { getFeed, createPost, deletePost, toggleLike, addComment, deleteComment };
