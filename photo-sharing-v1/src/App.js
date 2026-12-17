import "./App.css";
import React, { useEffect, useState } from "react";
import { Alert, Box, CircularProgress, Container, Grid, Paper, Stack, Typography } from "@mui/material";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import UserComments from "./components/UserComments";
import LoginRegister from "./components/LoginRegister";
import AddPhotoDialog from "./components/AddPhotoDialog";
import { AuthProvider, useAuth } from "./context/AuthContext";

function WelcomeView({ user }) {
  return (
    <Box className="welcome-view">
      <Typography variant="overline" color="primary" fontWeight={700}>YOUR PHOTO COMMUNITY</Typography>
      <Typography variant="h4" fontWeight={800} sx={{ mt: 1, mb: 1 }}>Welcome back, {user.first_name}.</Typography>
      <Typography color="text.secondary" sx={{ maxWidth: 580, lineHeight: 1.8 }}>
        Explore the community, discover members, and share moments through photos. Choose a person from the list to view their profile and photo collection.
      </Typography>
      <Stack direction="row" spacing={1} sx={{ mt: 3 }}>
        <Box className="welcome-pill">📷 Share photos</Box>
        <Box className="welcome-pill">💬 Join conversations</Box>
      </Stack>
    </Box>
  );
}

function AppContent() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [addPhotoOpen, setAddPhotoOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [notice, setNotice] = useState("");
  // Lab 1 extra credit: always start with Advanced Features disabled.
  const [advancedFeatures, setAdvancedFeatures] = useState(false);

  // A direct URL to one photo is an explicit bookmark/deep link. Enable the
  // stepper for that route so refresh and shared photo URLs continue to work.
  // Normal application startup (/, /users, /photos/:userId) remains disabled.
  useEffect(() => {
    const isIndividualPhotoUrl = /^\/photos\/[^/]+\/[^/]+\/?$/.test(location.pathname);
    if (!loading && user && isIndividualPhotoUrl) {
      setAdvancedFeatures(true);
    }
  }, [loading, user, location.pathname]);

  useEffect(() => {
    if (!loading && !user && location.pathname !== "/login") {
      navigate("/login", { replace: true, state: { from: location.pathname } });
    } else if (!loading && user && (location.pathname === "/login" || location.pathname === "/")) {
      navigate("/users", { replace: true });
    }
  }, [loading, user, location.pathname, navigate]);

  if (loading) {
    return <Box className="center-state"><CircularProgress /><Typography color="text.secondary">Checking your session...</Typography></Box>;
  }

  if (!user) return <LoginRegister />;

  const handleAdvancedFeaturesChange = (enabled) => {
    setAdvancedFeatures(enabled);

    // Leaving stepper mode returns to the user's complete photo collection.
    const parts = location.pathname.split("/").filter(Boolean);
    if (!enabled && parts.length === 3 && parts[0] === "photos") {
      navigate(`/photos/${parts[1]}`, { replace: true });
    }
  };

  const handleUploadSuccess = () => {
    setAddPhotoOpen(false);
    setRefreshKey((value) => value + 1);
    setNotice("Your photo was uploaded successfully.");
    navigate(`/photos/${user._id}`);
  };

  return (
    <Box className="app-shell">
      <TopBar
        onAddPhoto={() => setAddPhotoOpen(true)}
        advancedFeatures={advancedFeatures}
        onToggleAdvancedFeatures={handleAdvancedFeaturesChange}
      />
      <Container maxWidth="xl" className="page-container">
        {notice && <Alert severity="success" onClose={() => setNotice("")} sx={{ mb: 2 }}>{notice}</Alert>}
        <Grid container spacing={3} alignItems="flex-start">
          <Grid item xs={12} md={3} lg={2.5}>
            <Paper elevation={0} className="sidebar-paper">
              <UserList refreshKey={refreshKey} />
            </Paper>
          </Grid>
          <Grid item xs={12} md={9} lg={9.5}>
            <Paper elevation={0} className="content-paper">
              <Routes>
                <Route path="/users" element={<WelcomeView user={user} />} />
                <Route path="/users/:userId" element={<UserDetail />} />
                <Route path="/photos/:userId" element={<UserPhotos refreshKey={refreshKey} advancedFeatures={advancedFeatures} onDataChanged={() => setRefreshKey((value) => value + 1)} />} />
                <Route path="/photos/:userId/:photoId" element={<UserPhotos refreshKey={refreshKey} advancedFeatures={advancedFeatures} onDataChanged={() => setRefreshKey((value) => value + 1)} />} />
                <Route path="/comments/:userId" element={<UserComments />} />
                <Route path="*" element={<Navigate to="/users" replace />} />
              </Routes>
            </Paper>
          </Grid>
        </Grid>
      </Container>
      <AddPhotoDialog open={addPhotoOpen} onClose={() => setAddPhotoOpen(false)} onSuccess={handleUploadSuccess} />
    </Box>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}
