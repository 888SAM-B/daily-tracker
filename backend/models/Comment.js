const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
    entry_id: { type: mongoose.Schema.Types.ObjectId, ref: 'DailyEntry', required: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Commenter
    role: { type: String, required: true },
    message: { type: String, required: true },
    created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Comment', commentSchema);
