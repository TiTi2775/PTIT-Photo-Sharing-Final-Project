const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
  comment: { type: String, required: true, trim: true },
  date_time: { type: Date, default: Date.now },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
});

const photoSchema = new mongoose.Schema({
  file_name: { type: String, required: true },
  date_time: { type: Date, default: Date.now },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  comments: { type: [commentSchema], default: [] },
});

// These indexes support the Lab 3 user photo and authored-comment queries.
photoSchema.index({ user_id: 1, date_time: -1 });
photoSchema.index({ "comments.user_id": 1 });

module.exports = mongoose.models.Photo || mongoose.model("Photo", photoSchema);
