const mongoose = require("mongoose");
const Book = require("../models/Book");
require("dotenv").config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/minilibrary";

const books = [
  { title: "Clean Code", author: "Robert C. Martin", category: "Programming", publisher: "Prentice Hall", isbn: "9780132350884", totalQty: 5, availableQty: 5 },
  { title: "The Pragmatic Programmer", author: "Andrew Hunt", category: "Programming", publisher: "Addison-Wesley", isbn: "9780201616224", totalQty: 3, availableQty: 3 },
  { title: "Introduction to Algorithms", author: "Thomas H. Cormen", category: "Algorithms", publisher: "MIT Press", isbn: "9780262033848", totalQty: 4, availableQty: 4 },
  { title: "Artificial Intelligence", author: "Stuart Russell", category: "AI", publisher: "Pearson", isbn: "9780136042594", totalQty: 2, availableQty: 2 },
  { title: "Design Patterns", author: "Erich Gamma", category: "Software Engineering", publisher: "Addison-Wesley", isbn: "9780201633610", totalQty: 6, availableQty: 6 },
  { title: "Database System Concepts", author: "Abraham Silberschatz", category: "Database", publisher: "McGraw-Hill", isbn: "9780073523323", totalQty: 5, availableQty: 5 },
  { title: "You Don't Know JS", author: "Kyle Simpson", category: "JavaScript", publisher: "O'Reilly Media", isbn: "9781491904244", totalQty: 7, availableQty: 7 },
  { title: "Eloquent JavaScript", author: "Marijn Haverbeke", category: "JavaScript", publisher: "No Starch Press", isbn: "9781593279509", totalQty: 4, availableQty: 4 },
  { title: "Deep Learning", author: "Ian Goodfellow", category: "AI", publisher: "MIT Press", isbn: "9780262035613", totalQty: 3, availableQty: 3 },
  { title: "Operating System Concepts", author: "Abraham Silberschatz", category: "OS", publisher: "Wiley", isbn: "9781119456339", totalQty: 5, availableQty: 5 }
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    await Book.deleteMany({});
    await Book.insertMany(books);
    console.log("✅ Sample books inserted!");
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();
