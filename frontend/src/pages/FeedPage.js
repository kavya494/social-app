import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Box, Container, Typography, Button, Alert,
  Fab, useScrollTrigger, Zoom, CircularProgress,
} from "@mui/material";
import { KeyboardArrowUp, Refresh } from "@mui/icons-material";
import { getFeedAPI } from "../api/posts";
import { useAuth } from "../context/AuthContext";
import PostCard from "../components/post/PostCard";
import PostSkeleton from "../components/post/PostSkeleton";
import CreatePostModal from "../components/post/CreatePostModal";
import Navbar from "../components/layout/Navbar";

const LIMIT = 10;

const FeedPage = () => {
  const { isAuthenticated, user } = useAuth();
  const [posts, setPosts]         = useState([]);
  const [page, setPage]           = useState(1);
  const [hasMore, setHasMore]     = useState(true);
  const [loading, setLoading]     = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError]         = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const observerRef = useRef(null);   // Sentinel element ref
  const bottomRef   = useRef(null);   // Intersection observer target

  // ── Initial load ───────────────────────────────
  const fetchFeed = useCallback(async (pageNum = 1, replace = false) => {
    try {
      replace ? setLoading(true) : setLoadingMore(true);
      setError("");
      const { data } = await getFeedAPI(pageNum, LIMIT);
      setPosts((prev) => replace ? data.posts : [...prev, ...data.posts]);
      setHasMore(data.pagination.hasMore);
      setPage(pageNum);
    } catch {
      setError("Failed to load posts. Please try again.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => { fetchFeed(1, true); }, [fetchFeed]);

  // ── Infinite scroll via IntersectionObserver ───
  useEffect(() => {
    if (!bottomRef.current) return;
    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore && !loading) {
          fetchFeed(page + 1, false);
        }
      },
      { threshold: 0.5 }
    );
    observerRef.current.observe(bottomRef.current);
    return () => observerRef.current?.disconnect();
  }, [hasMore, loadingMore, loading, page, fetchFeed]);

  // ── Post created ───────────────────────────────
  const handlePostCreated = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  // ── Post deleted ───────────────────────────────
  const handlePostDelete = (postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  };

  // ── Post updated (likes / comments) ───────────
  const handlePostUpdate = (postId, updates) => {
    setPosts((prev) =>
      prev.map((p) => p._id === postId ? { ...p, ...updates } : p)
    );
  };

  // ── Back to top FAB ────────────────────────────
  const trigger = useScrollTrigger({ threshold: 400 });
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <Navbar onCreatePost={() => setModalOpen(true)} />

      <Container maxWidth="sm" sx={{ py: 3, px: { xs: 1.5, sm: 3 } }}>
        {/* Page header */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
          <Box>
            <Typography variant="h5" fontWeight={700} color="primary.main">Social Feed</Typography>
            <Typography variant="body2" color="text.secondary">See what everyone is sharing</Typography>
          </Box>
          <Button startIcon={<Refresh />} onClick={() => fetchFeed(1, true)} size="small"
            variant="outlined" sx={{ borderRadius: "20px" }}>
            Refresh
          </Button>
        </Box>

        {/* Error */}
        {error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}
            action={<Button color="inherit" size="small" onClick={() => fetchFeed(1, true)}>Retry</Button>}>
            {error}
          </Alert>
        )}

        {/* Loading skeletons */}
        {loading && Array.from({ length: 3 }).map((_, i) => <PostSkeleton key={i} />)}

        {/* Feed */}
        {!loading && posts.length === 0 && !error && (
          <Box sx={{ textAlign: "center", py: 8 }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>No posts yet</Typography>
            <Typography variant="body2" color="text.secondary" mb={2}>Be the first to share something!</Typography>
            {isAuthenticated && (
              <Button variant="contained" onClick={() => setModalOpen(true)} sx={{ borderRadius: "20px" }}>
                Create First Post
              </Button>
            )}
          </Box>
        )}

        {posts.map((post) => (
          <PostCard
            key={post._id}
            post={post}
            onDelete={handlePostDelete}
            onUpdate={handlePostUpdate}
          />
        ))}

        {/* Infinite scroll sentinel */}
        <Box ref={bottomRef} sx={{ height: 40, display: "flex", justifyContent: "center", alignItems: "center" }}>
          {loadingMore && <CircularProgress size={28} color="primary" />}
          {!hasMore && posts.length > 0 && (
            <Typography variant="caption" color="text.secondary">You've seen all posts ✨</Typography>
          )}
        </Box>
      </Container>

      {/* Create Post Modal */}
      <CreatePostModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onPostCreated={handlePostCreated}
      />

      {/* Scroll to top FAB */}
      <Zoom in={trigger}>
        <Fab color="primary" size="small" onClick={scrollToTop}
          sx={{ position: "fixed", bottom: 24, right: 24, boxShadow: "0 4px 16px rgba(91,76,245,0.4)" }}>
          <KeyboardArrowUp />
        </Fab>
      </Zoom>
    </Box>
  );
};

export default FeedPage;
