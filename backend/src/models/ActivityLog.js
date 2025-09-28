const mongoose = require('mongoose');
const Schema = mongoose.Schema;


const ActivityLogSchema = new Schema({
user: { type: Schema.Types.ObjectId, ref: 'User' },
book: { type: Schema.Types.ObjectId, ref: 'Book' },
action: { type: String, required: true }, // 'request', 'approve', 'borrow', 'return', 'create', 'update', 'delete'
description: String,
status: String, // 'pending', 'approved', 'borrowed', 'returned', 'rejected'
requestDate: Date,
approveDate: Date,
dueDate: Date,
returnDate: Date,
borrowId: { type: Schema.Types.ObjectId, ref: 'Borrow' },
createdAt: { type: Date, default: Date.now }
});


module.exports = mongoose.model('ActivityLog', ActivityLogSchema);