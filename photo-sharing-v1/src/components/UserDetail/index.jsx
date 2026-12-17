import React, { useEffect, useState } from "react";
import { Alert, Avatar, Box, Button, CircularProgress, Divider, Stack, Typography } from "@mui/material";
import { Link, useParams } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

function UserDetail() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    fetchModel(`/user/${userId}`)
      .then((data) => { if (active) setUser(data); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [userId]);

  if (loading) return <Box className="detail-loading"><CircularProgress /></Box>;
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!user) return null;

  return (
    <Box>
      <Typography variant="overline" color="primary" fontWeight={800} letterSpacing={1.2}>MEMBER PROFILE</Typography>
      <Box className="profile-hero">
        <Avatar className="profile-avatar">{user.first_name?.charAt(0)}{user.last_name?.charAt(0)}</Avatar>
        <Box>
          <Typography variant="h4" fontWeight={800}>{user.first_name} {user.last_name}</Typography>
          <Typography color="text.secondary">{user.occupation || "PhotoShare member"}</Typography>
        </Box>
      </Box>
      <Divider sx={{ my: 3 }} />
      <Stack spacing={2.2}>
        <Box><Typography className="profile-label">LOCATION</Typography><Typography>{user.location || "Not provided"}</Typography></Box>
        <Box><Typography className="profile-label">ABOUT</Typography><Typography sx={{ whiteSpace: "pre-wrap" }}>{user.description || "This member hasn't added a description yet."}</Typography></Box>
        <Box><Typography className="profile-label">OCCUPATION</Typography><Typography>{user.occupation || "Not provided"}</Typography></Box>
      </Stack>
      <Button component={Link} to={`/photos/${user._id}`} variant="contained" sx={{ mt: 4, textTransform: "none", px: 3 }}>View photos →</Button>
    </Box>
  );
}

export default UserDetail;
