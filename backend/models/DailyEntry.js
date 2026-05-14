const mongoose = require('mongoose');

const dailyEntrySchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true }, // Format: YYYY-MM-DD
    routine: { type: mongoose.Schema.Types.Mixed }, // JSON for wake-up, reading, etc.
    supplements: { type: mongoose.Schema.Types.Mixed }, // New Section
    health: { type: mongoose.Schema.Types.Mixed }, // JSON for water, etc.
    peopleSkills: { type: mongoose.Schema.Types.Mixed }, // Renamed Section
    score: { type: mongoose.Schema.Types.Mixed }, // Calculated scores
    status: { 
        type: String, 
        enum: ['pending', 'approved', 'rejected', 'reviewed'], 
        default: 'pending' 
    },
    ap_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    coach_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    created_at: { type: Date, default: Date.now }
});

// Index for faster lookups
dailyEntrySchema.index({ user_id: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('DailyEntry', dailyEntrySchema);
