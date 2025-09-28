const mongoose = require('mongoose');

const borrowSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  status: { type: String, enum: ['requested', 'borrowed', 'returned', 'declined'], default: 'requested' },
  approved: { type: Boolean, default: false },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  borrowDate: { type: Date },
  dueDate: { type: Date },
  returnDate: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Borrow', borrowSchema);
