const Borrow = require('../models/Borrow');
const Book = require('../models/Book');
const ActivityLog = require('../models/ActivityLog');

// Request to borrow a book
exports.borrowBook = async (req, res) => {
  try {
    const { bookId } = req.body;
    const userId = req.user._id;

    // Check if book exists and is available
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (book.availableQty <= 0) {
      return res.status(400).json({ message: 'Book is not available' });
    }

    // Check if user already has a pending or active request for this book
    const existingBorrow = await Borrow.findOne({
      user: userId,
      book: bookId,
      status: { $in: ['requested', 'borrowed'] }
    });

    if (existingBorrow) {
      return res.status(400).json({ message: 'You already have a request for this book' });
    }

    // Create borrow request
    const borrow = new Borrow({
      user: userId,
      book: bookId,
      status: 'requested',
      requestDate: new Date()
    });

    await borrow.save();

    // Create activity log
    await ActivityLog.create({
      user: userId,
      book: bookId,
      action: 'request',
      description: `Requested to borrow "${book.title}"`,
      status: 'pending',
      requestDate: new Date(),
      borrowId: borrow._id
    });

    res.json({ message: 'Borrow request created successfully', borrow });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Approve borrow request (admin only)
exports.approveBorrow = async (req, res) => {
  try {
    const { borrowId } = req.params;
    const adminId = req.user._id;

    const borrow = await Borrow.findById(borrowId).populate('book');
    if (!borrow) {
      return res.status(404).json({ message: 'Borrow request not found' });
    }

    if (borrow.status !== 'requested') {
      return res.status(400).json({ message: 'Borrow request is not pending' });
    }

    // Check if book is still available
    if (borrow.book.availableQty <= 0) {
      return res.status(400).json({ message: 'Book is no longer available' });
    }

    // Calculate due date (14 days from now)
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    // Update borrow record
    borrow.status = 'borrowed';
    borrow.approved = true;
    borrow.approvedBy = adminId;
    borrow.borrowDate = new Date();
    borrow.dueDate = dueDate;
    await borrow.save();

    // Update book available quantity
    await Book.findByIdAndUpdate(borrow.book._id, {
      $inc: { availableQty: -1 }
    });

    // Create activity logs
    await ActivityLog.create({
      user: adminId,
      book: borrow.book._id,
      action: 'approve',
      description: `Approved borrow request for "${borrow.book.title}"`,
      status: 'approved',
      approveDate: new Date(),
      dueDate: dueDate,
      borrowId: borrow._id
    });

    await ActivityLog.create({
      user: borrow.user,
      book: borrow.book._id,
      action: 'borrow',
      description: `Borrowed "${borrow.book.title}"`,
      status: 'borrowed',
      requestDate: borrow.requestDate,
      approveDate: new Date(),
      dueDate: dueDate,
      borrowId: borrow._id
    });

    res.json({ message: 'Borrow request approved successfully', borrow });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Decline borrow request (admin only)
exports.declineBorrow = async (req, res) => {
  try {
    const { borrowId } = req.params;
    const adminId = req.user._id;

    const borrow = await Borrow.findById(borrowId).populate('book');
    if (!borrow) {
      return res.status(404).json({ message: 'Borrow request not found' });
    }

    if (borrow.status !== 'requested') {
      return res.status(400).json({ message: 'Borrow request is not pending' });
    }

    // Update borrow record
    borrow.status = 'declined';
    borrow.approved = false;
    borrow.approvedBy = adminId;
    await borrow.save();

    // Create activity log
    await ActivityLog.create({
      user: adminId,
      book: borrow.book._id,
      action: 'decline',
      description: `Declined borrow request for "${borrow.book.title}"`,
      status: 'rejected',
      borrowId: borrow._id
    });

    await ActivityLog.create({
      user: borrow.user,
      book: borrow.book._id,
      action: 'decline',
      description: `Borrow request for "${borrow.book.title}" was declined`,
      status: 'rejected',
      requestDate: borrow.requestDate,
      borrowId: borrow._id
    });

    res.json({ message: 'Borrow request declined successfully', borrow });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Return book
exports.returnBook = async (req, res) => {
  try {
    const { borrowId } = req.params;
    const userId = req.user._id;

    const borrow = await Borrow.findById(borrowId).populate('book');
    if (!borrow) {
      return res.status(404).json({ message: 'Borrow record not found' });
    }

    if (borrow.user.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'You can only return your own books' });
    }

    if (borrow.status !== 'borrowed') {
      return res.status(400).json({ message: 'Book is not currently borrowed' });
    }

    // Update borrow record
    borrow.status = 'returned';
    borrow.returnDate = new Date();
    await borrow.save();

    // Update book available quantity
    await Book.findByIdAndUpdate(borrow.book._id, {
      $inc: { availableQty: 1 }
    });

    // Create activity log
    await ActivityLog.create({
      user: userId,
      book: borrow.book._id,
      action: 'return',
      description: `Returned "${borrow.book.title}"`,
      status: 'returned',
      requestDate: borrow.requestDate,
      approveDate: borrow.approveDate,
      dueDate: borrow.dueDate,
      returnDate: new Date(),
      borrowId: borrow._id
    });

    res.json({ message: 'Book returned successfully', borrow });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Get my borrows
exports.getMyBorrows = async (req, res) => {
  try {
    const userId = req.user._id;
    const borrows = await Borrow.find({ user: userId })
      .populate('book', 'title author')
      .populate('approvedBy', 'username')
      .sort({ createdAt: -1 });

    res.json(borrows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Get all borrows (admin only)
exports.getAllBorrows = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const borrows = await Borrow.find(filter)
      .populate('user', 'username role')
      .populate('book', 'title author')
      .populate('approvedBy', 'username')
      .sort({ createdAt: -1 });

    res.json(borrows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};
