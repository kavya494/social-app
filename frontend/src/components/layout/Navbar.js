import React, { useState } from "react";
import {
  AppBar, Toolbar, Typography, Button, Avatar, Box,
  IconButton, Menu, MenuItem, Divider, useMediaQuery, useTheme,
} from "@mui/material";
import { Explore, AddCircleOutline, Logout } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-toastify";

const Navbar = ({ onCreatePost }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [anchorEl, setAnchorEl] = useState(null);

  const handleLogout = () => {
    logout();
    setAnchorEl(null);
    toast.info("Logged out");
    navigate("/login");
  };

  const initials = user?.username?.slice(0, 2).toUpperCase() || "?";

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        background: "rgba(255,255,255,0.9)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid #E8E6F5",
        color: "text.primary",
      }}
    >
      <Toolbar sx={{ justifyContent: "space-between", maxWidth: 720, mx: "auto", width: "100%", px: { xs: 2, sm: 3 } }}>
        <Box onClick={() => navigate("/feed")} sx={{ display: "flex", alignItems: "center", gap: 1, cursor: "pointer" }}>
          <Explore sx={{ color: "primary.main", fontSize: 28 }} />
          {!isMobile && <Typography variant="h6" fontWeight={700} color="primary.main">SocialSpace</Typography>}
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {isAuthenticated ? (
            <>
              <Button variant="contained" startIcon={<AddCircleOutline />} onClick={onCreatePost} size="small"
                sx={{ borderRadius: "20px", px: 2 }}>
                {isMobile ? "Post" : "Create Post"}
              </Button>
              <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} size="small">
                <Avatar sx={{ width: 36, height: 36, fontSize: 14 }}>{initials}</Avatar>
              </IconButton>
              <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}
                PaperProps={{ sx: { borderRadius: 3, mt: 1, minWidth: 180, boxShadow: "0 8px 32px rgba(91,76,245,0.15)" } }}>
                <Box sx={{ px: 2, py: 1.5 }}>
                  <Typography variant="subtitle2" fontWeight={600}>@{user?.username}</Typography>
                  <Typography variant="caption" color="text.secondary">{user?.email}</Typography>
                </Box>
                <Divider />
                <MenuItem onClick={handleLogout} sx={{ color: "error.main", gap: 1, mt: 0.5 }}>
                  <Logout fontSize="small" /> Logout
                </MenuItem>
              </Menu>
            </>
          ) : (
            <>
              <Button variant="outlined" size="small" onClick={() => navigate("/login")} sx={{ borderRadius: "20px" }}>Login</Button>
              <Button variant="contained" size="small" onClick={() => navigate("/signup")} sx={{ borderRadius: "20px" }}>Sign Up</Button>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
