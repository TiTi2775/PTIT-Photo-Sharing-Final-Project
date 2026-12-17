const mongoose = require("mongoose");
require("dotenv").config();

async function dbConnect() {
  if (!process.env.DB_URL) {
    throw new Error("DB_URL is missing. Copy .env.example to .env and configure your local MongoDB connection string.");
  }
  await mongoose.connect(process.env.DB_URL);
  console.log("Connected to MongoDB.");
}

module.exports = dbConnect;
