import React, { useEffect, useState } from "react";
import { Alert, Avatar, Box, Button, Card, CardContent, CardMedia, CircularProgress, Divider, Stack, TextField, Typography } from "@mui/material";
import { Link, useNavigate, useParams } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import { apiRequest, getApiBase } from "../../lib/api";
import "./styles.css";

function formatDate(value) {
  if (!value) return "Unknown date";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function UserPhotos({ refreshKey = 0, advancedFeatures = false, onDataChanged = () => {} }) {
  const { userId, photoId } = useParams();
  const navigate = useNavigate();
  const [photos, setPhotos] = useState([]);
  const [owner, setOwner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [drafts, setDrafts] = useState({});
  const [sendingPhoto, setSendingPhoto] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([fetchModel(`/photosOfUser/${userId}`), fetchModel(`/user/${userId}`)])
      .then(([photoData, userData]) => {
        if (active) { setPhotos(photoData); setOwner(userData); }
      })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [userId, refreshKey]);

  // In Advanced Features mode, entering a user's photo collection opens the
  // first photo. replace:true avoids leaving the collection as an extra
  // history entry; Previous/Next then create normal browser history entries.
  useEffect(() => {
    if (advancedFeatures && !photoId && !loading && photos.length > 0) {
      navigate(`/photos/${userId}/${photos[0]._id}`, { replace: true });
    }
  }, [advancedFeatures, photoId, loading, photos, userId, navigate]);

  const submitComment = async (photoId) => {
    const commentText = (drafts[photoId] || "").trim();
    if (!commentText) return;
    setSendingPhoto(photoId);
    setError("");
    try {
      const newComment = await apiRequest(`/commentsOfPhoto/${photoId}`, {
        method: "POST",
        body: { comment: commentText },
      });
      setPhotos((current) => current.map((photo) => photo._id === photoId
        ? { ...photo, comments: [...(photo.comments || []), newComment] }
        : photo));
      setDrafts((current) => ({ ...current, [photoId]: "" }));
      onDataChanged();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSendingPhoto("");
    }
  };

  if (loading) return <Box className="photos-loading"><CircularProgress /><Typography color="text.secondary">Loading photos...</Typography></Box>;
  if (error && photos.length === 0) return <Alert severity="error">{error}</Alert>;

  const visiblePhotos = photoId ? photos.filter((photo) => String(photo._id) === String(photoId)) : photos;
  if (photoId && !loading && visiblePhotos.length === 0) return <Alert severity="error">This photo does not belong to the selected user or no longer exists.</Alert>;

  const currentPhotoIndex = photoId
    ? photos.findIndex((photo) => String(photo._id) === String(photoId))
    : -1;
  const stepperEnabled = advancedFeatures && Boolean(photoId) && currentPhotoIndex >= 0;
  const goToPhoto = (index) => {
    if (index < 0 || index >= photos.length) return;
    navigate(`/photos/${userId}/${photos[index]._id}`);
  };

  return (
    <Box>
      <Typography variant="overline" color="primary" fontWeight={800} letterSpacing={1.2}>{photoId ? "PHOTO DETAIL" : "PHOTO COLLECTION"}</Typography>
      <Typography variant="h4" fontWeight={800} sx={{ mt: 0.4 }}>{photoId ? "Photo and discussion" : (owner ? `${owner.first_name}'s photos` : "Photos")}</Typography>
      <Typography color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>{photoId ? "Viewing one photo and all of its comments." : `${photos.length} ${photos.length === 1 ? "photo" : "photos"} shared by this member`}</Typography>
      {photoId && (
        <Button
          component={Link}
          to={stepperEnabled ? `/users/${userId}` : `/photos/${userId}`}
          variant="text"
          sx={{ mb: 2, textTransform: "none" }}
        >
          {stepperEnabled ? "← Back to member profile" : "← Back to all photos"}
        </Button>
      )}
      {stepperEnabled && (
        <Box className="photo-stepper" aria-label="Photo navigation">
          <Button
            variant="outlined"
            onClick={() => goToPhoto(currentPhotoIndex - 1)}
            disabled={currentPhotoIndex <= 0}
            sx={{ textTransform: "none", minWidth: 112 }}
          >
            ← Previous
          </Button>
          <Box className="photo-stepper-status">
            <Typography fontWeight={800}>Photo {currentPhotoIndex + 1} of {photos.length}</Typography>
            <Typography variant="caption" color="text.secondary">Bookmark or share this photo using its browser URL.</Typography>
          </Box>
          <Button
            variant="contained"
            onClick={() => goToPhoto(currentPhotoIndex + 1)}
            disabled={currentPhotoIndex >= photos.length - 1}
            sx={{ textTransform: "none", minWidth: 112 }}
          >
            Next →
          </Button>
        </Box>
      )}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {!photoId && photos.length === 0 && <Box className="empty-photos"><Typography fontSize={36}>📷</Typography><Typography fontWeight={700}>No photos yet</Typography><Typography color="text.secondary" variant="body2">This member hasn't shared any photos.</Typography></Box>}
      <Stack spacing={3}>
        {visiblePhotos.map((photo) => (
          <Card key={photo._id} className="photo-card" elevation={0}>
            <Box className="photo-card-heading">
              <Avatar sx={{ bgcolor: "#e5ebff", color: "#2b4388", fontWeight: 700 }}>{owner?.first_name?.charAt(0) || "P"}</Avatar>
              <Box>
                <Typography fontWeight={700}>{owner ? `${owner.first_name} ${owner.last_name}` : "PhotoShare member"}</Typography>
                <Typography variant="caption" color="text.secondary">Added {formatDate(photo.date_time)}</Typography>
              </Box>
            </Box>
            <CardMedia component="img" image={`${getApiBase()}/images/${encodeURIComponent(photo.file_name)}`} alt={`Photo uploaded by ${owner?.first_name || "member"}`} className="photo-image" />
            <CardContent className="photo-comments">
              <Typography variant="subtitle1" fontWeight={800} sx={{ mb: 1.5 }}>Comments <Typography component="span" color="text.secondary" variant="caption">({photo.comments?.length || 0})</Typography></Typography>
              <Stack spacing={1.5}>
                {(photo.comments || []).map((comment) => (
                  <Box key={comment._id} className="comment-row">
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={700} component={Link} to={comment.user?._id ? `/users/${comment.user._id}` : "#"} className="comment-author">
                        {comment.user ? `${comment.user.first_name} ${comment.user.last_name}` : "Unknown user"}
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 0.25, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{comment.comment}</Typography>
                      <Typography variant="caption" color="text.secondary">{formatDate(comment.date_time)}</Typography>
                    </Box>
                  </Box>
                ))}
                {(photo.comments || []).length === 0 && <Typography variant="body2" color="text.secondary">Be the first to comment on this photo.</Typography>}
              </Stack>
              <Divider sx={{ my: 2 }} />
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ sm: "flex-start" }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Write a comment..."
                  value={drafts[photo._id] || ""}
                  onChange={(event) => setDrafts((current) => ({ ...current, [photo._id]: event.target.value }))}
                  onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); submitComment(photo._id); } }}
                />
                <Button variant="contained" onClick={() => submitComment(photo._id)} disabled={sendingPhoto === photo._id || !(drafts[photo._id] || "").trim()} sx={{ minWidth: 100, textTransform: "none" }}>
                  {sendingPhoto === photo._id ? "Sending..." : "Comment"}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  );
}

export default UserPhotos;
