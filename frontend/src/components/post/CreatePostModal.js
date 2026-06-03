import React, { useState, useRef } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Box, Typography, IconButton,
  CircularProgress, Chip, Avatar,
} from "@mui/material";
import { Close, Image, DeleteOutline } from "@mui/icons-material";
import { useAuth } from "../../context/AuthContext";
import { createPostAPI } from "../../api/posts";
import { toast } from "react-toastify";

const CreatePostModal = ({ open, onClose, onPostCreated }) => {
  const { user } = useAuth();
  const [content, setContent]     = useState("");
  const [image, setImage]         = useState(null);       // File object
  const [preview, setPreview]     = useState(null);       // Data URL for preview
  const [loading, setLoading]     = useState(false);
  const fileInputRef = useRef(null);

  const initials = user?.username?.slice(0, 2).toUpperCase() || "?";

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }
    setImage(file);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImage(null);
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleClose = () => {
    setContent("");
    removeImage();
    onClose();
  };

  const handleSubmit = async () => {
    if (!content.trim() && !image) {
      toast.warning("Add some text or an image");
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      if (content.trim()) formData.append("content", content.trim());
      if (image) formData.append("image", image);

      const { data } = await createPostAPI(formData);
      onPostCreated(data.post);
      toast.success("Post shared! 🎉");
      handleClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm"
      PaperProps={{ sx: { borderRadius: 4, p: 0.5 } }}>
      <DialogTitle sx={{ pb: 0 }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Typography variant="h6" fontWeight={700}>Create Post</Typography>
          <IconButton onClick={handleClose} size="small"><Close /></IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        {/* User info */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2 }}>
          <Avatar sx={{ width: 42, height: 42, fontSize: 16 }}>{initials}</Avatar>
          <Box>
            <Typography variant="subtitle2" fontWeight={600}>@{user?.username}</Typography>
            <Chip label="Public" size="small" color="primary" variant="outlined"
              sx={{ height: 18, fontSize: 11, borderRadius: 1 }} />
          </Box>
        </Box>

        {/* Text area */}
        <TextField
          multiline rows={4} fullWidth
          placeholder="What's on your mind?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          inputProps={{ maxLength: 1000 }}
          variant="outlined"
          sx={{ mb: 1,
            "& .MuiOutlinedInput-root": { borderRadius: 3, fontSize: "0.95rem" },
          }}
        />
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", textAlign: "right" }}>
          {content.length}/1000
        </Typography>

        {/* Image preview */}
        {preview && (
          <Box sx={{ mt: 1.5, position: "relative", borderRadius: 3, overflow: "hidden", border: "1px solid #E8E6F5" }}>
            <img src={preview} alt="Preview" style={{ width: "100%", maxHeight: 280, objectFit: "cover", display: "block" }} />
            <IconButton onClick={removeImage} size="small"
              sx={{ position: "absolute", top: 8, right: 8, bgcolor: "rgba(0,0,0,0.5)", color: "white",
                "&:hover": { bgcolor: "rgba(0,0,0,0.7)" } }}>
              <DeleteOutline fontSize="small" />
            </IconButton>
          </Box>
        )}

        {/* Add image button */}
        {!preview && (
          <Button variant="outlined" startIcon={<Image />} onClick={() => fileInputRef.current?.click()}
            sx={{ mt: 1.5, borderRadius: 2, borderStyle: "dashed" }} fullWidth>
            Add Image (optional)
          </Button>
        )}
        <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleImageSelect} />
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button onClick={handleClose} variant="outlined" sx={{ borderRadius: 2 }}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading || (!content.trim() && !image)}
          sx={{ borderRadius: 2, minWidth: 100 }}>
          {loading ? <CircularProgress size={20} color="inherit" /> : "Share Post"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CreatePostModal;
