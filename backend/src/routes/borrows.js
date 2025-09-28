const express = require('express');
const router = express.Router();
const { auth, adminOnly } = require('../middlewares/auth');
const borrowController = require('../controllers/borrowController');

// Request to borrow a book
router.post('/', auth, borrowController.borrowBook);

// Approve borrow request (admin only)
router.put('/:borrowId/approve', auth, adminOnly, borrowController.approveBorrow);

// Decline borrow request (admin only)
router.put('/:borrowId/decline', auth, adminOnly, borrowController.declineBorrow);

// Return book
router.put('/:borrowId/return', auth, borrowController.returnBook);

// Get my borrows
router.get('/my', auth, borrowController.getMyBorrows);

// Get all borrows (admin only)
router.get('/', auth, adminOnly, borrowController.getAllBorrows);

module.exports = router;
