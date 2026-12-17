const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../db/userModel");
const requireAuth = require("../middleware/auth");

const router = express.Router();

function publicUser(user) {
  return {
    _id: user._id,
    login_name: user.login_name,
    first_name: user.first_name,
    last_name: user.last_name,
    location: user.location || "",
    description: user.description || "",
    occupation: user.occupation || "",
  };
}

// Registration is intentionally public so a visitor can create an account.
router.post("/", async (request, response) => {
  try {
    const { login_name, password, first_name, last_name, location = "", description = "", occupation = "" } = request.body || {};
    const normalizedLogin = typeof login_name === "string" ? login_name.trim().toLowerCase() : "";

    if (!normalizedLogin) return response.status(400).json({ error: "Login name is required." });
    if (typeof password !== "string" || !password.trim()) return response.status(400).json({ error: "Password is required." });
    if (typeof first_name !== "string" || !first_name.trim()) return response.status(400).json({ error: "First name is required." });
    if (typeof last_name !== "string" || !last_name.trim()) return response.status(400).json({ error: "Last name is required." });

    const existing = await User.findOne({ login_name: normalizedLogin });
    if (existing) return response.status(400).json({ error: "This login name is already taken. Please choose another one." });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      login_name: normalizedLogin,
      password: passwordHash,
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      location: typeof location === "string" ? location.trim() : "",
      description: typeof description === "string" ? description.trim() : "",
      occupation: typeof occupation === "string" ? occupation.trim() : "",
    });

    return response.status(201).json({ message: "Account created successfully.", user: publicUser(user), login_name: user.login_name });
  } catch (error) {
    if (error.code === 11000) return response.status(400).json({ error: "This login name is already taken." });
    console.error("Registration error:", error);
    return response.status(500).json({ error: "Unable to create the account. Please try again." });
  }
});

router.get("/list", requireAuth, async (request, response) => {
  try {
    // Lab 3 base fields plus the two optional extra-credit counters.
    // Aggregations avoid fetching every photo/comment into Node.js.
    const Photo = require("../db/photoModel");
    const [users, photoCounts, commentCounts] = await Promise.all([
      User.find({}, "_id first_name last_name")
        .sort({ first_name: 1, last_name: 1 })
        .lean(),
      Photo.aggregate([
        { $group: { _id: "$user_id", count: { $sum: 1 } } },
      ]),
      Photo.aggregate([
        { $unwind: "$comments" },
        { $group: { _id: "$comments.user_id", count: { $sum: 1 } } },
      ]),
    ]);

    const photoCountByUser = new Map(photoCounts.map((item) => [String(item._id), item.count]));
    const commentCountByUser = new Map(commentCounts.map((item) => [String(item._id), item.count]));

    response.json(users.map((user) => ({
      ...user,
      photo_count: photoCountByUser.get(String(user._id)) || 0,
      comment_count: commentCountByUser.get(String(user._id)) || 0,
    })));
  } catch (error) {
    console.error("User list error:", error);
    response.status(500).json({ error: "Unable to load users." });
  }
});

router.get("/:id", requireAuth, async (request, response) => {
  try {
    if (!/^[0-9a-fA-F]{24}$/.test(request.params.id)) return response.status(400).json({ error: "Invalid user id." });
    // Keep the Lab 3 public profile response limited to the fields required by the view.
    // login_name and password must not leak through this API.
    const user = await User.findById(request.params.id, "_id first_name last_name location description occupation").lean();
    if (!user) return response.status(400).json({ error: "No user found with this id." });
    response.json(user);
  } catch (error) {
    console.error("User detail error:", error);
    response.status(500).json({ error: "Unable to load this user." });
  }
});

module.exports = router;
