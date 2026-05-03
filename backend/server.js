import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";

dotenv.config();

const upload = multer({ storage: multer.memoryStorage() });

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// 🔗 MongoDB Connection
const connectDB = async () => {
  try {
    await mongoose.connect(
      process.env.MONGO_URI || "mongodb://127.0.0.1:27017/plagiarism_detector"
    );
    console.log("✅ MongoDB Connected");
  } catch (error) {
    console.error("❌ DB Connection Error:", error.message);
    process.exit(1);
  }
};

// Connect DB BEFORE starting server
await connectDB();

// Routes
app.get("/", (req, res) => {
  res.send("🚀 API is running...");
});

app.post("/api/analyze", upload.fields([{ name: "file1", maxCount: 1 }, { name: "file2", maxCount: 1 }]), (req, res) => {
  // Mock response for frontend development
  const file1 = req.files && req.files['file1'] ? req.files['file1'][0] : null;
  const file2 = req.files && req.files['file2'] ? req.files['file2'][0] : null;
  
  if (!file1 || !file2) {
    return res.status(400).json({ error: "Please upload exactly two documents." });
  }

  // Simulate processing time
  setTimeout(() => {
    res.json({
      similarityScore: Math.floor(Math.random() * 100),
      matches: ["Sample match 1", "Sample match 2"],
      message: "Analysis completed successfully"
    });
  }, 2000);
});

// Global Error Handler (IMPORTANT for production)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

// Server start
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});