require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const models = require("../modelData/models");
const User = require("./userModel");
const Photo = require("./photoModel");
const SchemaInfo = require("./schemaInfo");

const DEFAULT_PASSWORD = "password123";

async function dbLoad() {
  if (!process.env.DB_URL) throw new Error("DB_URL is missing. Add your MongoDB connection string to .env.");
  await mongoose.connect(process.env.DB_URL);
  console.log("Connected to MongoDB. Replacing the demo dataset...");

  await Promise.all([User.deleteMany({}), Photo.deleteMany({}), SchemaInfo.deleteMany({})]);
  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);
  const fakeToRealUserId = new Map();
  const sourceUsers = models.userListModel();

  for (const source of sourceUsers) {
    const loginName = `${source.first_name}${source.last_name}`.toLowerCase().replace(/[^a-z0-9]/g, "");
    const saved = await User.create({
      login_name: loginName,
      password: passwordHash,
      first_name: source.first_name,
      last_name: source.last_name,
      location: source.location || "",
      description: source.description || "",
      occupation: source.occupation || "",
    });
    fakeToRealUserId.set(source._id, saved._id);
    console.log(`Seeded ${loginName} (${source.first_name} ${source.last_name})`);
  }

  const sourcePhotos = sourceUsers.flatMap((user) => models.photoOfUserModel(user._id));
  for (const sourcePhoto of sourcePhotos) {
    const savedPhoto = await Photo.create({
      file_name: sourcePhoto.file_name,
      date_time: new Date(sourcePhoto.date_time),
      user_id: fakeToRealUserId.get(sourcePhoto.user_id),
      comments: (sourcePhoto.comments || []).map((comment) => ({
        comment: comment.comment,
        date_time: new Date(comment.date_time),
        user_id: fakeToRealUserId.get(comment.user._id),
      })),
    });
    console.log(`Seeded photo ${savedPhoto.file_name}`);
  }

  await SchemaInfo.create({ version: "2.0" });
  console.log("Demo data loaded successfully.");
  console.log(`Default password for all demo users: ${DEFAULT_PASSWORD}`);
  await mongoose.disconnect();
}

dbLoad().catch(async (error) => {
  console.error("Database seeding failed:", error);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
