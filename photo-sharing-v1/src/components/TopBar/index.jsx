import React from "react";
import { AppBar, Avatar, Box, Button, Checkbox, FormControlLabel, Toolbar, Typography } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./styles.css";

function TopBar({ onAddPhoto, advancedFeatures = false, onToggleAdvancedFeatures = () => {} }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const pageContext = location.pathname.startsWith("/comments/") ? "Member comments" : location.pathname.startsWith("/photos/") ? (location.pathname.split("/").filter(Boolean).length > 2 ? "Photo detail" : "Photo collection") : location.pathname.startsWith("/users/") ? "Member profile" : "Community";

  const handleLogout = async () => {
    try { await logout(); } catch (_error) { /* The client still clears its local token. */ }
    navigate("/login", { replace: true });
  };

  return (
    <AppBar className="topbar-appBar" position="sticky" elevation={0}>
      <Toolbar className="topbar-toolbar">
        <Box className="brand-wrap" onClick={() => navigate("/users")} role="button" tabIndex={0}>
          <Box className="brand-mark">P</Box>
          <Box>
            <Typography variant="subtitle1" fontWeight={800} lineHeight={1.1}>PhotoShare</Typography>
            <Typography variant="caption" sx={{ opacity: 0.7 }}>PTIT community</Typography>
          </Box>
        </Box>
        <Box sx={{ flexGrow: 1 }} />
        {user && <>
          <Typography variant="caption" className="app-context">{pageContext}</Typography>
          <Box className="logged-user">
            <Avatar sx={{ width: 34, height: 34, bgcolor: "#dce6ff", color: "#243b78", fontSize: 14, fontWeight: 800 }}>{user.first_name?.charAt(0)}{user.last_name?.charAt(0)}</Avatar>
            <Typography variant="body2" fontWeight={600}>Hi {user.first_name}</Typography>
          </Box>
          <FormControlLabel
            className="advanced-features-control"
            control={
              <Checkbox
                checked={advancedFeatures}
                onChange={(event) => onToggleAdvancedFeatures(event.target.checked)}
                size="small"
                sx={{ color: "rgba(255,255,255,.8)", "&.Mui-checked": { color: "#91aaff" } }}
              />
            }
            label="Enable Advanced Features"
            sx={{ ml: 1.2, mr: 0.5, color: "rgba(255,255,255,.9)", "& .MuiFormControlLabel-label": { fontSize: 12, whiteSpace: "nowrap" } }}
          />
          <Button onClick={onAddPhoto} variant="contained" color="secondary" size="medium" sx={{ ml: 1, textTransform: "none", fontWeight: 700 }}>＋ Add Photo</Button>
          <Button onClick={handleLogout} color="inherit" sx={{ ml: 1, textTransform: "none" }}>Logout</Button>
        </>}
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;
