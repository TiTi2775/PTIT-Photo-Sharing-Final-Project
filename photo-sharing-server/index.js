require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const dbConnect = require("./db/dbConnect");
const User = require("./db/userModel");
const Photo = require("./db/photoModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const requireAuth = require("./middleware/auth");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");

const app = express();
const port = Number(process.env.PORT) || 8081;
const jwtSecret = process.env.JWT_SECRET;

const allowedOrigins = (process.env.FRONTEND_ORIGIN || "").split(",").map((origin) => origin.trim()).filter(Boolean);
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("This frontend origin is not allowed by CORS."));
  },
  allowedHeaders: ["Content-Type", "Authorization"],
  methods: ["GET", "POST", "OPTIONS"],
}));
app.use(express.json({ limit: "1mb" }));
app.use("/images", express.static(path.join(__dirname, "images")));

app.get("/", (_request, response) => response.json({ message: "PTIT Photo Sharing API is running." }));
app.get("/health", (_request, response) => response.json({ status: "ok" }));

app.post("/admin/login", async (request, response) => {
  try {
    const loginName = typeof request.body?.login_name === "string" ? request.body.login_name.trim().toLowerCase() : "";
    const password = typeof request.body?.password === "string" ? request.body.password : "";
    if (!loginName || !password) return response.status(400).json({ error: "Login name and password are required." });

    const user = await User.findOne({ login_name: loginName }).select("+password");
    if (!user) return response.status(400).json({ error: "The login name or password is incorrect." });
    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) return response.status(400).json({ error: "The login name or password is incorrect." });
    if (!jwtSecret) return response.status(500).json({ error: "JWT_SECRET is not configured on the server." });

    const token = jwt.sign({ userId: user._id }, jwtSecret, { expiresIn: "7d" });
    const loggedInUser = {
      _id: user._id,
      login_name: user.login_name,
      first_name: user.first_name,
      last_name: user.last_name,
    };
    // Keep the user properties at the top level (including _id) for the assignment API contract.
    return response.json({ ...loggedInUser, token, user: loggedInUser });
  } catch (error) {
    console.error("Login error:", error);
    response.status(500).json({ error: "Unable to log in. Please try again." });
  }
});

// With JWT authentication, the client logs out by discarding its token.
app.post("/admin/logout", (request, response) => {
  const header = request.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return response.status(400).json({ error: "No user is currently logged in." });
  try {
    jwt.verify(token, jwtSecret);
    return response.json({ message: "Logged out successfully. Remove the token from the client." });
  } catch (_error) {
    return response.status(400).json({ error: "No valid logged-in session was found." });
  }
});

app.get("/admin/me", requireAuth, (request, response) => response.json({ user: request.currentUser }));

app.use("/user", UserRouter);
app.use("/", PhotoRouter);

app.use((error, _request, response, _next) => {
  console.error("Unhandled server error:", error);
  response.status(500).json({ error: "An unexpected server error occurred." });
});

async function start() {
  try {
    if (!jwtSecret) throw new Error("JWT_SECRET is missing. Add it to the server environment.");
    await dbConnect();
    app.listen(port, "0.0.0.0", () => console.log(`Photo Sharing API listening on port ${port}`));
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

if (require.main === module) start();
module.exports = app;
