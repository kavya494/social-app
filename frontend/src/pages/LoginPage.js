import React, { useState } from "react";
import {
  Box, Card, CardContent, TextField, Button, Typography,
  InputAdornment, IconButton, Alert, CircularProgress, Link,
} from "@mui/material";
import { Visibility, VisibilityOff, Explore } from "@mui/icons-material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { loginAPI } from "../api/auth";
import { toast } from "react-toastify";

const LoginPage = () => {
  const { login } = useAuth();
  const navigate   = useNavigate();
  const [form, setForm]           = useState({ email: "", password: "" });
  const [showPwd, setShowPwd]     = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState("");

  const handleChange = (e) => { setForm((p) => ({ ...p, [e.target.name]: e.target.value })); setError(""); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { setError("All fields required"); return; }
    setLoading(true);
    try {
      const { data } = await loginAPI(form);
      login(data.user, data.token);
      toast.success(`Welcome back, ${data.user.username}! 👋`);
      navigate("/feed");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #F0EFFA 0%, #E8E6F5 50%, #F5F0FF 100%)",
      display: "flex", alignItems: "center", justifyContent: "center", p: 2,
    }}>
      <Card sx={{ width: "100%", maxWidth: 420, p: 2 }}>
        <CardContent>
          <Box sx={{ textAlign: "center", mb: 4 }}>
            <Box sx={{
              width: 60, height: 60, borderRadius: "50%", mx: "auto", mb: 2,
              background: "linear-gradient(135deg, #5B4CF5, #FF6B6B)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Explore sx={{ color: "white", fontSize: 28 }} />
            </Box>
            <Typography variant="h5" color="primary" gutterBottom fontWeight={700}>Welcome Back</Typography>
            <Typography variant="body2" color="text.secondary">Sign in to SocialSpace</Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField fullWidth label="Email" name="email" type="email"
              value={form.email} onChange={handleChange} margin="normal" />
            <TextField fullWidth label="Password" name="password"
              type={showPwd ? "text" : "password"}
              value={form.password} onChange={handleChange} margin="normal"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPwd((v) => !v)} edge="end">
                      {showPwd ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <Button type="submit" fullWidth variant="contained" size="large"
              disabled={loading} sx={{ mt: 3, mb: 2, py: 1.5 }}>
              {loading ? <CircularProgress size={22} color="inherit" /> : "Sign In"}
            </Button>
          </Box>

          <Typography variant="body2" textAlign="center" color="text.secondary">
            Don't have an account?{" "}
            <Link component={RouterLink} to="/signup" fontWeight={600}>Create one</Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default LoginPage;
