const Book = require('../models/Book');
const ActivityLog = require('../models/ActivityLog');


exports.list = async (req, res) => {
try {
const { q, author, category, page = 1, limit = 20 } = req.query;
const filter = {};
if (q) filter.title = { $regex: q, $options: 'i' };
if (author) filter.author = { $regex: author, $options: 'i' };
if (category) filter.category = category;
const books = await Book.find(filter).skip((page-1)*limit).limit(parseInt(limit));
res.json(books);
} catch (err) {
console.error(err);
res.status(500).json({ message: 'Server error' });
}
};


exports.get = async (req, res) => {
try {
const book = await Book.findById(req.params.id);
if (!book) return res.status(404).json({ message: 'Not found' });
res.json(book);
} catch (err) { res.status(500).json({ message: 'Server error' }); }
};


exports.create = async (req, res) => {
try {
const payload = req.body;
const book = await Book.create(payload);
await ActivityLog.create({ user: req.user._id, book: book._id, action: 'create', description: `Created book ${book.title}` });
res.json(book);
} catch (err) { console.error(err); res.status(500).json({ message: 'Server error' }); }
};


exports.update = async (req, res) => {
	try {
		const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true });
		if (!book) return res.status(404).json({ message: 'Not found' });
		await ActivityLog.create({ user: req.user._id, book: book._id, action: 'update', description: `Updated book ${book.title}` });
		res.json(book);
	} catch (err) { 
		console.error(err); 
		res.status(500).json({ message: 'Server error' }); 
	}
};