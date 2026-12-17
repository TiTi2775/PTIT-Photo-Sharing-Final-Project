import React, { useState } from "react";
import { Alert, Box, Button, Divider, Paper, Stack, Tab, Tabs, TextField, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { apiRequest } from "../../lib/api";
import "./styles.css";

const emptyRegistration = {
  login_name: "",
  password: "",
  confirm_password: "",
  first_name: "",
  last_name: "",
  location: "",
  description: "",
  occupation: "",
};

export default function LoginRegister() {
  const [tab, setTab] = useState(0);
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [registration, setRegistration] = useState(emptyRegistration);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const updateRegistration = (field) => (event) => {
    setRegistration((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      const loggedInUser = await login(loginName, loginPassword);
      navigate(`/users/${loggedInUser._id}`, { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (registration.password !== registration.confirm_password) {
      setError("Password and Confirm Password do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const { confirm_password, ...payload } = registration;
      await apiRequest("/user", { method: "POST", body: payload });
      setRegistration(emptyRegistration);
      setSuccess("Your account has been created. You can now log in with your new account.");
      setTab(0);
      setLoginName(payload.login_name);
      setLoginPassword("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box className="auth-page">
      <Box className="auth-topbar">
        <Typography variant="subtitle1" fontWeight={800}>PTIT PhotoShare</Typography>
        <Typography variant="body2" fontWeight={700}>Please Login</Typography>
      </Box>
      <Box className="auth-intro">
        <Typography className="auth-brand" variant="h6">PTIT <span>PhotoShare</span></Typography>
        <Typography variant="overline" sx={{ color: "#9fb4ff", letterSpacing: 2, fontWeight: 700 }}>A PLACE FOR YOUR MOMENTS</Typography>
        <Typography variant="h2" fontWeight={800} sx={{ mt: 2, mb: 2, fontSize: { xs: 36, md: 52 }, lineHeight: 1.1 }}>
          Moments are better when shared.
        </Typography>
        <Typography sx={{ color: "rgba(255,255,255,.72)", maxWidth: 430, lineHeight: 1.8 }}>
          Sign in to explore member photos, leave comments, and share your own images with the community.
        </Typography>
        <Box className="auth-decoration">✦</Box>
      </Box>
      <Paper elevation={0} className="auth-card">
        <Typography variant="h5" fontWeight={800}>Welcome</Typography>
        <Typography color="text.secondary" sx={{ mt: 0.5, mb: 2.5 }}>Please log in or create an account to continue.</Typography>
        <Tabs value={tab} onChange={(_event, value) => { setTab(value); setError(""); setSuccess(""); }} variant="fullWidth" sx={{ mb: 2.5 }}>
          <Tab label="Login" />
          <Tab label="Register" />
        </Tabs>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
        {tab === 0 ? (
          <Box component="form" onSubmit={handleLogin}>
            <Stack spacing={2}>
              <TextField label="Login Name" value={loginName} onChange={(event) => setLoginName(event.target.value)} required fullWidth autoComplete="username" />
              <TextField label="Password" type="password" value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} required fullWidth autoComplete="current-password" />
              <Button type="submit" variant="contained" size="large" disabled={submitting} fullWidth>{submitting ? "Please wait..." : "Login"}</Button>
              <Divider><Typography variant="caption" color="text.secondary">DEMO ACCESS</Typography></Divider>
              <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                Seeded demo accounts use the password <b>password123</b>. Example login name: <b>ianmalcolm</b>.
              </Typography>
            </Stack>
          </Box>
        ) : (
          <Box component="form" onSubmit={handleRegister}>
            <Stack spacing={1.6}>
              <Typography variant="subtitle2" color="primary.main" fontWeight={700}>Account information</Typography>
              <TextField label="Login Name" value={registration.login_name} onChange={updateRegistration("login_name")} required fullWidth autoComplete="username" />
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                <TextField label="Password" type="password" value={registration.password} onChange={updateRegistration("password")} required fullWidth autoComplete="new-password" />
                <TextField label="Confirm Password" type="password" value={registration.confirm_password} onChange={updateRegistration("confirm_password")} required fullWidth autoComplete="new-password" />
              </Stack>
              <Divider />
              <Typography variant="subtitle2" color="primary.main" fontWeight={700}>Profile information</Typography>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                <TextField label="First Name" value={registration.first_name} onChange={updateRegistration("first_name")} required fullWidth />
                <TextField label="Last Name" value={registration.last_name} onChange={updateRegistration("last_name")} required fullWidth />
              </Stack>
              <TextField label="Location (optional)" value={registration.location} onChange={updateRegistration("location")} fullWidth />
              <TextField label="Occupation (optional)" value={registration.occupation} onChange={updateRegistration("occupation")} fullWidth />
              <TextField label="Description (optional)" value={registration.description} onChange={updateRegistration("description")} fullWidth multiline minRows={2} />
              <Button type="submit" variant="contained" size="large" disabled={submitting} fullWidth>{submitting ? "Please wait..." : "Register Me"}</Button>
            </Stack>
          </Box>
        )}
      </Paper>
    </Box>
  );
}
