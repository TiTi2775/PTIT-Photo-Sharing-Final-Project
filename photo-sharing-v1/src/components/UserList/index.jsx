import React, { useEffect, useState } from "react";
import { Alert, Avatar, Box, Chip, CircularProgress, Divider, List, ListItemButton, ListItemText, Stack, Typography } from "@mui/material";
import { Link, NavLink } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

function UserList({ refreshKey = 0 }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    fetchModel("/user/list")
      .then((data) => { if (active) setUsers(data); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [refreshKey]);

  return (
    <Box>
      <Typography variant="overline" color="text.secondary" fontWeight={800} letterSpacing={1.2}>COMMUNITY</Typography>
      <Typography variant="h6" fontWeight={800} sx={{ mt: 0.2, mb: 1.5 }}>Members</Typography>
      {loading && <Box sx={{ py: 3, textAlign: "center" }}><CircularProgress size={24} /></Box>}
      {error && <Alert severity="error">{error}</Alert>}
      {!loading && !error && users.length === 0 && <Typography color="text.secondary" variant="body2">No members found.</Typography>}
      <List disablePadding>
        {users.map((person, index) => (
          <React.Fragment key={person._id}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <ListItemButton component={NavLink} to={`/users/${person._id}`} className={({ isActive }) => isActive ? "member-link active" : "member-link"} sx={{ minWidth: 0, flex: 1, borderRadius: 2, px: 1 }}>
                <Avatar sx={{ width: 36, height: 36, mr: 1.1, bgcolor: ["#e4eaff", "#fce8df", "#e1f2eb", "#f4e9ff"][index % 4], color: "#26396b", fontWeight: 700, fontSize: 13 }}>{person.first_name?.charAt(0)}{person.last_name?.charAt(0)}</Avatar>
                <ListItemText primary={`${person.first_name} ${person.last_name}`} primaryTypographyProps={{ fontWeight: 600, fontSize: 13, noWrap: true }} />
              </ListItemButton>
              <Stack direction="row" spacing={0.45} sx={{ pr: 0.5, flexShrink: 0 }}>
                <Chip
                  size="small"
                  label={person.photo_count ?? 0}
                  title={`${person.photo_count ?? 0} photos`}
                  sx={{ height: 23, minWidth: 27, bgcolor: "#e4f5e9", color: "#19733a", fontWeight: 800, fontSize: 11, "& .MuiChip-label": { px: 0.8 } }}
                />
                <Chip
                  component={Link}
                  to={`/comments/${person._id}`}
                  clickable
                  size="small"
                  label={person.comment_count ?? 0}
                  title={`View ${person.comment_count ?? 0} comments by ${person.first_name}`}
                  sx={{ height: 23, minWidth: 27, bgcolor: "#fde8e8", color: "#b42332", fontWeight: 800, fontSize: 11, "& .MuiChip-label": { px: 0.8 }, "&:hover": { bgcolor: "#fbd5d5" } }}
                />
              </Stack>
            </Box>
            {index < users.length - 1 && <Divider component="li" sx={{ borderColor: "#edf0f5" }} />}
          </React.Fragment>
        ))}
      </List>
      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.2, lineHeight: 1.6 }}>
        Green: photos · Red: comments (select a red count to view them)
      </Typography>
    </Box>
  );
}

export default UserList;
