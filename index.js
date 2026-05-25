const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// Статика (фронтенд з public/)
app.use(express.static(path.join(__dirname, "public")));

// ====== MongoDB підключення ======
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/lms";

mongoose
  .connect(MONGO_URI)
  .then(() => console.log(" MongoDB connected"))
  .catch((err) => console.error(" Mongo error:", err));

// ====== Моделі ======
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  role: { type: String, enum: ["student", "teacher", "admin"] },
});
const User = mongoose.model("User", userSchema);

const courseSchema = new mongoose.Schema({
  title: String,
  description: String,
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  students: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
});
const Course = mongoose.model("Course", courseSchema);

// ====== API ======

// --- Користувачі ---
app.get("/api/users", async (req, res) => {
  const users = await User.find();
  res.json(users);
});

app.post("/api/users", async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- Курси ---
app.get("/api/courses", async (req, res) => {
  const courses = await Course.find().populate("teacher").populate("students");
  res.json(courses);
});

app.post("/api/courses", async (req, res) => {
  try {
    const course = new Course(req.body);
    await course.save();
    res.json(course);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- Запис студента на курс ---
app.post("/api/enroll", async (req, res) => {
  try {
    const { courseId, studentId } = req.body;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ error: "Course not found" });

    course.students.push(studentId);
    await course.save();

    res.json({ message: "Student enrolled", course });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ====== Запуск ======
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
