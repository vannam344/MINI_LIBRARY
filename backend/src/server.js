const app = require("./app");
const mongoose = require("mongoose");
const config = require("./config");
const Book = require("./models/Book");

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await mongoose.connect(config.mongoUri);
    console.log("✅ Connected to MongoDB");
    // seed 20 books if none exist
    const count = await Book.countDocuments();
    if (count === 0) {
      const samples = Array.from({ length: 20 }).map((_, i) => ({
        title: `Sample Book ${i + 1}`,
        author: `Author ${i + 1}`,
        category: ["Programming", "AI", "Database", "Fiction"][i % 4],
        publisher: "Demo Publisher",
        isbn: `ISBN-${i + 1}`,
        totalQty: 5,
        availableQty: 5
      }));
      await Book.insertMany(samples);
      console.log("📚 Seeded 20 sample books");
    }
    app.listen(PORT, () => {
      console.log(`✅ Server is running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Failed to connect to MongoDB:", err.message);
    process.exit(1);
  }
}

start();
