const mongoose = require('mongoose');
const Schema = mongoose.Schema;


const BookSchema = new Schema({
title: { type: String, required: true },
author: String,
category: String,
publisher: String,
isbn: String,
totalQty: { type: Number, default: 1 },
availableQty: { type: Number, default: 1 },
createdAt: { type: Date, default: Date.now }
});


module.exports = mongoose.model('Book', BookSchema);