import React, { useState } from "react";
import {
  Box, Card, CardContent, TextField, Button, Typography,
  InputAdornment, IconButton, Alert, CircularProgress, Link,
} from "@mui/material";
import { Visibility, VisibilityOff, PersonAdd } from "@mui/icons-material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { signupAPI } from "../api/auth";
import { toast } from "react-toastify";

const SignupPage = () => {
  const { login } = useAuth();
  const navigate   = useNavigate();
  const [form, setForm]       = useState({ username: "", email: "", password: "" });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  const handleChange = (e) => { setForm((p) => ({ ...p, [e.target.name]: e.target.value })); setError(""); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.email || !form.password) { setError("All fields required"); return; }
    if (form.password.length < 6) { setError("Password must be at least 6 characters"); return; }
    setLoading(true);
    try {
      const { data } = await signupAPI(form);
      login(data.user, data.token);
      toast.success(`Welcome, ${data.user.username}! 🎉`);
      navigate("/feed");
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || "Signup failed");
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
      <Card sx={{ width: "100%", maxWidth: 440, p: 2 }}>
        <CardContent>
          <Box sx={{ textAlign: "center", mb: 4 }}>
            <Box sx={{
              width: 60, height: 60, borderRadius: "50%", mx: "auto", mb: 2,
              background: "linear-gradient(135deg, #5B4CF5, #FF6B6B)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <PersonAdd sx={{ color: "white", fontSize: 28 }} />
            </Box>
            <Typography variant="h5" color="primary" gutterBottom fontWeight={700}>Create Account</Typography>
            <Typography variant="body2" color="text.secondary">Join the community and start sharing</Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField fullWidth label="Username" name="username"
              value={form.username} onChange={handleChange} margin="normal"
              placeholder="e.g. cool_user123" inputProps={{ maxLength: 20 }}
              helperText="Letters, numbers, underscores — 3 to 20 chars" />
            <TextField fullWidth label="Email" name="email" type="email"
              value={form.email} onChange={handleChange} margin="normal" />
            <TextField fullWidth label="Password" name="password"
              type={showPwd ? "text" : "password"}
              value={form.password} onChange={handleChange} margin="normal"
              helperText="Minimum 6 characters"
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
              {loading ? <CircularProgress size={22} color="inherit" /> : "Create Account"}
            </Button>
          </Box>

          <Typography variant="body2" textAlign="center" color="text.secondary">
            Already have an account?{" "}
            <Link component={RouterLink} to="/login" fontWeight={600}>Sign in</Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default SignupPage;
