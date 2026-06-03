import React, { useState } from "react";
import {
  Card, CardContent, CardMedia, CardActions,
  Box, Avatar, Typography, IconButton, Button,
  Collapse, TextField, Divider, Chip, CircularProgress,
} from "@mui/material";
import {
  Favorite, FavoriteBorder, ChatBubbleOutline,
  DeleteOutline, Send, ExpandMore, ExpandLess,
} from "@mui/icons-material";
import { useAuth } from "../../context/AuthContext";
import { toggleLikeAPI, addCommentAPI, deleteCommentAPI, deletePostAPI } from "../../api/posts";
import { toast } from "react-toastify";
import { formatDistanceToNow } from "./timeUtils";

const PostCard = ({ post, onDelete, onUpdate }) => {
  const { user, isAuthenticated } = useAuth();
  const [likeLoading, setLikeLoading] = useState(false);
  const [commentOpen, setCommentOpen] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const isOwner = user?._id === post.author?.toString() || user?._id === post.author;

  // ── Like / Unlike ──────────────────────────────
  const handleLike = async () => {
    if (!isAuthenticated) { toast.info("Please login to like posts"); return; }
    setLikeLoading(true);
    try {
      const { data } = await toggleLikeAPI(post._id);
      onUpdate(post._id, { likesCount: data.likesCount, isLiked: data.isLiked });
    } catch {
      toast.error("Failed to update like");
    } finally {
      setLikeLoading(false);
    }
  };

  // ── Add Comment ────────────────────────────────
  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    if (!isAuthenticated) { toast.info("Please login to comment"); return; }
    setCommentLoading(true);
    try {
      const { data } = await addCommentAPI(post._id, commentText.trim());
      onUpdate(post._id, {
        comments: [...(post.comments || []), data.comment],
        commentsCount: data.commentsCount,
      });
      setCommentText("");
    } catch {
      toast.error("Failed to add comment");
    } finally {
      setCommentLoading(false);
    }
  };

  // ── Delete Comment ─────────────────────────────
  const handleDeleteComment = async (commentId) => {
    try {
      const { data } = await deleteCommentAPI(post._id, commentId);
      onUpdate(post._id, {
        comments: post.comments.filter((c) => c._id !== commentId),
        commentsCount: data.commentsCount,
      });
    } catch {
      toast.error("Failed to delete comment");
    }
  };

  // ── Delete Post ────────────────────────────────
  const handleDeletePost = async () => {
    if (!window.confirm("Delete this post?")) return;
    setDeleteLoading(true);
    try {
      await deletePostAPI(post._id);
      onDelete(post._id);
      toast.success("Post deleted");
    } catch {
      toast.error("Failed to delete post");
    } finally {
      setDeleteLoading(false);
    }
  };

  const initials = post.username?.slice(0, 2).toUpperCase() || "?";

  return (
    <Card sx={{ mb: 2, transition: "box-shadow 0.2s", "&:hover": { boxShadow: "0 4px 24px rgba(91,76,245,0.12)" } }}>
      <CardContent sx={{ pb: 0 }}>
        {/* Header */}
        <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", mb: 1.5 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Avatar sx={{ width: 42, height: 42, fontSize: 16 }}>{initials}</Avatar>
            <Box>
              <Typography variant="subtitle2" fontWeight={700}>@{post.username}</Typography>
              <Typography variant="caption" color="text.secondary">
                {formatDistanceToNow(post.createdAt)}
              </Typography>
            </Box>
          </Box>
          {isOwner && (
            <IconButton onClick={handleDeletePost} disabled={deleteLoading} size="small" sx={{ color: "text.secondary" }}>
              {deleteLoading ? <CircularProgress size={16} /> : <DeleteOutline fontSize="small" />}
            </IconButton>
          )}
        </Box>

        {/* Post text */}
        {post.content && (
          <Typography variant="body1" sx={{ mb: post.imageUrl ? 1.5 : 0, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
            {post.content}
          </Typography>
        )}
      </CardContent>

      {/* Post image */}
      {post.imageUrl && (
        <CardMedia
          component="img"
          image={post.imageUrl}
          alt="Post image"
          sx={{ maxHeight: 400, objectFit: "cover", cursor: "pointer" }}
        />
      )}

      <CardActions sx={{ px: 2, py: 1, justifyContent: "space-between" }}>
        {/* Left: Like + Comment */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <IconButton onClick={handleLike} disabled={likeLoading} size="small"
            sx={{ color: post.isLiked ? "secondary.main" : "text.secondary", transition: "transform 0.1s",
              "&:active": { transform: "scale(1.3)" } }}>
            {post.isLiked
              ? <Favorite sx={{ fontSize: 22, color: "secondary.main" }} />
              : <FavoriteBorder sx={{ fontSize: 22 }} />}
          </IconButton>
          <Typography variant="body2" color="text.secondary" sx={{ minWidth: 20 }}>
            {post.likesCount ?? 0}
          </Typography>

          <IconButton onClick={() => setCommentOpen((v) => !v)} size="small" sx={{ ml: 0.5, color: "text.secondary" }}>
            <ChatBubbleOutline sx={{ fontSize: 20 }} />
          </IconButton>
          <Typography variant="body2" color="text.secondary">
            {post.commentsCount ?? 0}
          </Typography>
        </Box>

        {/* Right: comment toggle */}
        <Button size="small" endIcon={commentOpen ? <ExpandLess /> : <ExpandMore />}
          onClick={() => setCommentOpen((v) => !v)}
          sx={{ color: "text.secondary", fontWeight: 500, fontSize: 12 }}>
          {commentOpen ? "Hide" : "Comments"}
        </Button>
      </CardActions>

      {/* Comments section */}
      <Collapse in={commentOpen} timeout="auto">
        <Divider sx={{ mx: 2 }} />
        <Box sx={{ px: 2, py: 1.5 }}>
          {/* Existing comments */}
          {post.comments?.length > 0 ? (
            <Box sx={{ mb: 1.5, maxHeight: 240, overflowY: "auto" }}>
              {post.comments.map((c) => (
                <Box key={c._id} sx={{ display: "flex", alignItems: "flex-start", gap: 1, mb: 1.5 }}>
                  <Avatar sx={{ width: 28, height: 28, fontSize: 11 }}>
                    {c.username?.slice(0, 2).toUpperCase()}
                  </Avatar>
                  <Box sx={{ flex: 1, bgcolor: "#F5F4FF", borderRadius: 3, px: 1.5, py: 1 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <Typography variant="caption" fontWeight={700}>@{c.username}</Typography>
                      {(user?.username === c.username) && (
                        <IconButton size="small" onClick={() => handleDeleteComment(c._id)}
                          sx={{ p: 0, color: "text.secondary" }}>
                          <DeleteOutline sx={{ fontSize: 14 }} />
                        </IconButton>
                      )}
                    </Box>
                    <Typography variant="body2" sx={{ fontSize: "0.85rem" }}>{c.text}</Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          ) : (
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1.5, textAlign: "center" }}>
              No comments yet. Be the first!
            </Typography>
          )}

          {/* Add comment input */}
          {isAuthenticated && (
            <Box component="form" onSubmit={handleComment} sx={{ display: "flex", gap: 1, alignItems: "center" }}>
              <Avatar sx={{ width: 28, height: 28, fontSize: 11, flexShrink: 0 }}>
                {user?.username?.slice(0, 2).toUpperCase()}
              </Avatar>
              <TextField
                fullWidth size="small" placeholder="Write a comment…"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                inputProps={{ maxLength: 500 }}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 20, bgcolor: "#F5F4FF" } }}
              />
              <IconButton type="submit" disabled={!commentText.trim() || commentLoading}
                sx={{ color: "primary.main", bgcolor: "#F5F4FF", "&:hover": { bgcolor: "#ebe9ff" } }}>
                {commentLoading ? <CircularProgress size={16} /> : <Send fontSize="small" />}
              </IconButton>
            </Box>
          )}
        </Box>
      </Collapse>
    </Card>
  );
};

export default PostCard;
