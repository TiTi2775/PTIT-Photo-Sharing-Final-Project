import React, { useEffect, useState } from "react";
import { Alert, Avatar, Box, Card, CardContent, CardMedia, CircularProgress, Stack, Typography } from "@mui/material";
import { Link, useParams } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import { getApiBase } from "../../lib/api";

function formatDate(value) {
  if (!value) return "Unknown date";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default function UserComments() {
  const { userId } = useParams();
  const [result, setResult] = useState({ user: null, comments: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    fetchModel(`/commentsOfUser/${userId}`)
      .then((data) => { if (active) setResult(data); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [userId]);

  if (loading) return <Box sx={{ minHeight: 240, display: "flex", justifyContent: "center", alignItems: "center" }}><CircularProgress /></Box>;
  if (error) return <Alert severity="error">{error}</Alert>;

  const { user, comments } = result;
  return (
    <Box>
      <Typography variant="overline" color="primary" fontWeight={800} letterSpacing={1.2}>COMMUNITY ACTIVITY</Typography>
      <Typography variant="h4" fontWeight={800} sx={{ mt: 0.4 }}>Comments by {user?.first_name} {user?.last_name}</Typography>
      <Typography color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>{comments.length} {comments.length === 1 ? "comment" : "comments"} written by this member</Typography>
      {comments.length === 0 ? (
        <Box sx={{ py: 6, textAlign: "center", border: "1px dashed #d8deea", borderRadius: 3 }}>
          <Typography fontSize={34}>💬</Typography>
          <Typography fontWeight={700}>No comments yet</Typography>
          <Typography variant="body2" color="text.secondary">This member has not commented on any photos.</Typography>
        </Box>
      ) : (
        <Stack spacing={2}>
          {comments.map((item) => (
            <Card key={item._id} variant="outlined" sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, borderColor: "#e8edf5", borderRadius: 3, overflow: "hidden" }}>
              <CardMedia
                component={Link}
                to={`/photos/${item.photo.user_id}/${item.photo._id}`}
                image={`${getApiBase()}/images/${encodeURIComponent(item.photo.file_name)}`}
                title="Open photo and all its comments"
                sx={{ width: { xs: "100%", sm: 170 }, height: { xs: 180, sm: 145 }, flexShrink: 0, bgcolor: "#f2f4f8" }}
              />
              <CardContent sx={{ flex: 1, minWidth: 0 }}>
                <Stack direction="row" spacing={1.2} alignItems="center" sx={{ mb: 1 }}>
                  <Avatar sx={{ width: 32, height: 32, bgcolor: "#e5ebff", color: "#2b4388", fontSize: 12, fontWeight: 800 }}>{user?.first_name?.charAt(0)}{user?.last_name?.charAt(0)}</Avatar>
                  <Box>
                    <Typography fontWeight={800} fontSize={14}>{user?.first_name} {user?.last_name}</Typography>
                    <Typography variant="caption" color="text.secondary">{formatDate(item.date_time)}</Typography>
                  </Box>
                </Stack>
                <Typography component={Link} to={`/photos/${item.photo.user_id}/${item.photo._id}`} color="text.primary" underline="hover" sx={{ display: "block", textDecorationColor: "#aab4c4", whiteSpace: "pre-wrap", overflowWrap: "anywhere", lineHeight: 1.7 }}>
                  {item.comment}
                </Typography>
                <Typography component={Link} to={`/photos/${item.photo.user_id}/${item.photo._id}`} variant="caption" color="primary" sx={{ display: "inline-block", mt: 1, fontWeight: 700, textDecoration: "none" }}>
                  View photo and discussion →
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </Box>
  );
}
