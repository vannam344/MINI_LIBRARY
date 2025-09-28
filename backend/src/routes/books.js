// src/routes/books.js
const express = require('express');
const router = express.Router();
const Book = require('../models/Book');
const ActivityLog = require('../models/ActivityLog');
const { auth, adminOnly } = require('../middlewares/auth');

// list with basic search
router.get('/', async (req, res) => {
  try {
    const { q, author, category, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (q) filter.title = { $regex: q, $options: 'i' };
    if (author) filter.author = { $regex: author, $options: 'i' };
    if (category) filter.category = category;
    const skip = (Number(page) - 1) * Number(limit);
    const docs = await Book.find(filter).skip(skip).limit(Number(limit));
    res.json(docs);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// get single
router.get('/:id', async (req, res) => {
  try {
    const b = await Book.findById(req.params.id);
    if (!b) return res.status(404).json({ message: 'Book not found' });
    res.json(b);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// create (admin)
router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const payload = req.body;
    // basic checks
    if (!payload.title) return res.status(400).json({ message: 'title required' });
    const book = await Book.create({
      title: payload.title,
      author: payload.author || '',
      category: payload.category || '',
      publisher: payload.publisher || '',
      isbn: payload.isbn || '',
      totalQty: payload.totalQty ? Number(payload.totalQty) : 1,
      availableQty: payload.availableQty ? Number(payload.availableQty) : (payload.totalQty ? Number(payload.totalQty) : 1)
    });
    await ActivityLog.create({ user: req.user.id || req.user._id, book: book._id, action: 'create', description: `Created ${book.title}` });
    res.status(201).json(book);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// update (admin)
router.put('/:id', auth, adminOnly, async (req, res) => {
  try {
    const updated = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Not found' });
    await ActivityLog.create({ user: req.user.id || req.user._id, book: updated._id, action: 'update', description: `Updated ${updated.title}` });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// delete or decrement quantity (admin)
router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    const { qty } = req.query;
    if (qty) {
      const book = await Book.findById(req.params.id);
      if (!book) return res.status(404).json({ message: 'Not found' });
      const removeQty = Math.max(0, Number(qty));
      book.totalQty = Math.max(0, book.totalQty - removeQty);
      book.availableQty = Math.max(0, Math.min(book.availableQty, book.totalQty));
      await book.save();
      await ActivityLog.create({ user: req.user.id || req.user._id, book: book._id, action: 'decrement', description: `Decremented ${removeQty} of ${book.title}` });
      return res.json(book);
    }
    const removed = await Book.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ message: 'Not found' });
    await ActivityLog.create({ user: req.user.id || req.user._id, book: removed._id, action: 'delete', description: `Deleted ${removed.title}` });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
