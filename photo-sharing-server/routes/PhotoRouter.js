const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { randomUUID } = require("crypto");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const requireAuth = require("../middleware/auth");

const router = express.Router();
const imageDirectory = path.join(__dirname, "..", "images");
fs.mkdirSync(imageDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (_request, _file, callback) => callback(null, imageDirectory),
  filename: (_request, file, callback) => {
    const extension = path.extname(file.originalname || "").toLowerCase();
    callback(null, `${randomUUID()}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_request, file, callback) => {
    if (!file.mimetype || !file.mimetype.startsWith("image/")) {
      return callback(new Error("Only image files are allowed."));
    }
    callback(null, true);
  },
});

router.get("/photosOfUser/:id", requireAuth, async (request, response) => {
  try {
    if (!/^[0-9a-fA-F]{24}$/.test(request.params.id)) return response.status(400).json({ error: "Invalid user id." });
    const owner = await User.findById(request.params.id, "_id");
    if (!owner) return response.status(400).json({ error: "No user found with this id." });

    const photos = await Photo.find({ user_id: request.params.id }).sort({ date_time: -1 }).lean();
    const authorIds = [...new Set(photos.flatMap((photo) => (photo.comments || [])
      .filter((comment) => comment.user_id)
      .map((comment) => String(comment.user_id))))];
    const authors = await User.find({ _id: { $in: authorIds } }, "_id first_name last_name").lean();
    const authorMap = new Map(authors.map((user) => [String(user._id), user]));

    const result = photos.map((photo) => ({
      _id: photo._id,
      user_id: photo.user_id,
      file_name: photo.file_name,
      date_time: photo.date_time,
      comments: (photo.comments || []).map((comment) => ({
        _id: comment._id,
        comment: comment.comment,
        date_time: comment.date_time,
        user: authorMap.get(String(comment.user_id)) || null,
      })),
    }));
    response.json(result);
  } catch (error) {
    console.error("Photos of user error:", error);
    response.status(500).json({ error: "Unable to load this user's photos." });
  }
});


// Lab 3 extra credit: list every comment authored by a particular user,
// together with the minimum photo information needed for a thumbnail and deep link.
router.get("/commentsOfUser/:id", requireAuth, async (request, response) => {
  try {
    if (!/^[0-9a-fA-F]{24}$/.test(request.params.id)) {
      return response.status(400).json({ error: "Invalid user id." });
    }

    const author = await User.findById(request.params.id, "_id first_name last_name").lean();
    if (!author) return response.status(400).json({ error: "No user found with this id." });

    const photos = await Photo.find({ "comments.user_id": request.params.id })
      .select("_id user_id file_name comments")
      .lean();

    const authoredComments = [];
    photos.forEach((photo) => {
      (photo.comments || []).forEach((comment) => {
        if (String(comment.user_id) === String(request.params.id)) {
          authoredComments.push({
            _id: comment._id,
            comment: comment.comment,
            date_time: comment.date_time,
            photo: {
              _id: photo._id,
              user_id: photo.user_id,
              file_name: photo.file_name,
            },
          });
        }
      });
    });

    authoredComments.sort((left, right) => new Date(right.date_time) - new Date(left.date_time));
    return response.json({ user: author, comments: authoredComments });
  } catch (error) {
    console.error("Comments by user error:", error);
    return response.status(500).json({ error: "Unable to load this user's comments." });
  }
});

router.post("/commentsOfPhoto/:photo_id", requireAuth, async (request, response) => {
  try {
    const text = typeof request.body?.comment === "string" ? request.body.comment.trim() : "";
    if (!text) return response.status(400).json({ error: "Comment cannot be empty." });
    if (!/^[0-9a-fA-F]{24}$/.test(request.params.photo_id)) return response.status(400).json({ error: "Invalid photo id." });

    const photo = await Photo.findById(request.params.photo_id);
    if (!photo) return response.status(400).json({ error: "Photo not found." });

    const newComment = {
      comment: text,
      date_time: new Date(),
      user_id: request.currentUser._id,
    };
    photo.comments.push(newComment);
    await photo.save();

    const saved = photo.comments[photo.comments.length - 1];
    response.status(201).json({
      _id: saved._id,
      comment: saved.comment,
      date_time: saved.date_time,
      user: {
        _id: request.currentUser._id,
        first_name: request.currentUser.first_name,
        last_name: request.currentUser.last_name,
      },
    });
  } catch (error) {
    console.error("Add comment error:", error);
    response.status(500).json({ error: "Unable to add the comment." });
  }
});

router.post("/photos/new", requireAuth, (request, response) => {
  upload.single("photo")(request, response, async (uploadError) => {
    if (uploadError) {
      const status = uploadError.code === "LIMIT_FILE_SIZE" ? 400 : 400;
      return response.status(status).json({ error: uploadError.message || "Unable to upload this image." });
    }
    if (!request.file) return response.status(400).json({ error: "Please choose an image file." });

    try {
      const photo = await Photo.create({
        file_name: request.file.filename,
        date_time: new Date(),
        user_id: request.currentUser._id,
        comments: [],
      });
      return response.status(201).json(photo);
    } catch (error) {
      fs.unlink(request.file.path, () => {});
      console.error("Photo upload error:", error);
      return response.status(500).json({ error: "The image was uploaded but could not be saved to the database." });
    }
  });
});

module.exports = router;
