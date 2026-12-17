const jwt = require("jsonwebtoken");
const User = require("../db/userModel");

async function requireAuth(request, response, next) {
  const header = request.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";

  if (!token) {
    return response.status(401).json({ error: "You must log in to use this feature." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.userId).select("_id login_name first_name last_name");
    if (!user) {
      return response.status(401).json({ error: "The logged-in account no longer exists." });
    }
    request.currentUser = user;
    next();
  } catch (error) {
    return response.status(401).json({ error: "Your login session is invalid or has expired. Please log in again." });
  }
}

module.exports = requireAuth;
