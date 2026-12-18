
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const AIReview = require("./models/AIReview");

const testDatabase = async () => {
  try {
    await connectDB();

    // Insert a temporary test document
    const testReview = await AIReview.create({
      repository: "test/database-connection",
      pullRequestNumber: 999999,
      summary: "Temporary MongoDB integration test",
      issues: [],
    });

    console.log("Document saved:", testReview._id);

    // Retrieve the saved document
    const foundReview = await AIReview.findById(testReview._id);

    console.log("Document retrieved:", foundReview.summary);

    // Delete the temporary test document
    await AIReview.findByIdAndDelete(testReview._id);

    console.log("Temporary test document deleted successfully");

  } catch (error) {
    console.error("Database test failed:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB connection closed");
  }
};

testDatabase();
