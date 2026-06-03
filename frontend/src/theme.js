import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "light",
    primary:    { main: "#5B4CF5", light: "#7C6FF7", dark: "#3D31C9", contrastText: "#fff" },
    secondary:  { main: "#FF6B6B", light: "#FF8E8E", dark: "#E04A4A" },
    background: { default: "#F0EFFA", paper: "#FFFFFF" },
    text:       { primary: "#1A1A2E", secondary: "#6B6B8A" },
    divider:    "#E8E6F5",
  },
  typography: {
    fontFamily: '"Poppins", "Segoe UI", sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 600 },
    subtitle1: { fontWeight: 500 },
  },
  shape: { borderRadius: 16 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { textTransform: "none", fontWeight: 600, borderRadius: 12 },
        containedPrimary: {
          background: "linear-gradient(135deg, #5B4CF5 0%, #7C6FF7 100%)",
          boxShadow: "0 4px 15px rgba(91,76,245,0.3)",
          "&:hover": {
            background: "linear-gradient(135deg, #3D31C9 0%, #5B4CF5 100%)",
            boxShadow: "0 6px 20px rgba(91,76,245,0.4)",
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          boxShadow: "0 2px 20px rgba(91,76,245,0.08)",
          border: "1px solid #E8E6F5",
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: { "& .MuiOutlinedInput-root": { borderRadius: 12 } },
      },
    },
    MuiAvatar: {
      styleOverrides: {
        root: {
          background: "linear-gradient(135deg, #5B4CF5, #FF6B6B)",
          fontWeight: 700,
          fontFamily: '"Poppins", sans-serif',
        },
      },
    },
  },
});

export default theme;
