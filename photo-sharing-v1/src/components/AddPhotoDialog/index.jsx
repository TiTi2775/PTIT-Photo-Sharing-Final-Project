import React, { useEffect, useState } from "react";
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from "@mui/material";
import { apiRequest } from "../../lib/api";

export default function AddPhotoDialog({ open, onClose, onSuccess }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!file) { setPreview(""); return undefined; }
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const handleClose = () => {
    if (uploading) return;
    setFile(null);
    setError("");
    onClose();
  };

  const handleUpload = async () => {
    setError("");
    if (!file) { setError("Please choose an image before uploading."); return; }
    const formData = new FormData();
    formData.append("photo", file);
    setUploading(true);
    try {
      await apiRequest("/photos/new", { method: "POST", body: formData });
      setFile(null);
      onSuccess();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle fontWeight={800}>Add a new photo</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Typography color="text.secondary">Choose an image from your device. The photo will be added to your personal photo page.</Typography>
          {error && <Alert severity="error">{error}</Alert>}
          <Button component="label" variant="outlined">
            Choose image
            <input hidden type="file" accept="image/*" onChange={(event) => setFile(event.target.files?.[0] || null)} />
          </Button>
          {file && <Typography variant="body2">Selected: {file.name}</Typography>}
          {preview && <Box component="img" src={preview} alt="Selected upload preview" sx={{ width: "100%", maxHeight: 320, objectFit: "contain", borderRadius: 2, bgcolor: "grey.100" }} />}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} disabled={uploading} color="inherit">Cancel</Button>
        <Button onClick={handleUpload} variant="contained" disabled={uploading}>{uploading ? "Uploading..." : "Upload photo"}</Button>
      </DialogActions>
    </Dialog>
  );
}
