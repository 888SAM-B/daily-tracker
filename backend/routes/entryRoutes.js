const express = require('express');
const router = express.Router();
const DailyEntry = require('../models/DailyEntry');
const Comment = require('../models/Comment');
const { protect, authorize } = require('../middleware/auth');

// @route   POST /api/entries
// @desc    Submit daily habit data (User only — NO auto-scoring; score assigned by AP/Coach)
router.post('/', protect, authorize('user'), async (req, res) => {
    try {
        const { date, routine, supplements, health, peopleSkills } = req.body;

        const entry = new DailyEntry({
            user_id: req.user._id,
            date,
            routine,
            supplements,
            health,
            peopleSkills,
            score: { total: 0, breakdown: {} }, // Score starts at 0; AP/Coach will assign
            status: 'pending'
        });

        await entry.save();
        res.status(201).json(entry);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/entries/history
// @desc    Get current user's entry history
router.get('/history', protect, async (req, res) => {
    try {
        const entries = await DailyEntry.find({ user_id: req.user._id }).sort({ date: -1 });
        res.json(entries);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/entries/date/:date
// @desc    Get current user's entry for a specific date
router.get('/date/:date', protect, async (req, res) => {
    try {
        const entry = await DailyEntry.findOne({ 
            user_id: req.user._id, 
            date: req.params.date 
        }).populate('ap_id', 'name');
        res.json(entry);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/entries/user/:userId
// @desc    Get a specific user's entries (AP/Coach/Mentor/Admin only)
router.get('/user/:userId', protect, authorize('ap', 'coach', 'mentor', 'admin'), async (req, res) => {
    try {
        const entries = await DailyEntry.find({ user_id: req.params.userId })
            .sort({ date: -1 })
            .populate('ap_id', 'name');
        res.json(entries);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   PUT /api/entries/score/:id
// @desc    AP/Coach manually assigns score to an entry
router.put('/score/:id', protect, authorize('ap', 'coach', 'admin'), async (req, res) => {
    try {
        const { breakdown, total, feedback } = req.body;
        const entry = await DailyEntry.findById(req.params.id);
        if (!entry) return res.status(404).json({ message: 'Entry not found' });

        entry.score = { total, breakdown };
        entry.status = 'approved';
        entry.ap_id = req.user._id;
        await entry.save();

        // Save feedback as a comment if provided
        if (feedback) {
            const comment = new Comment({
                entry_id: entry._id,
                user_id: req.user._id,
                role: req.user.role,
                message: feedback
            });
            await comment.save();
        }

        res.json(entry);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   PUT /api/entries/reject/:id
// @desc    AP/Coach rejects an entry with a reason
router.put('/reject/:id', protect, authorize('ap', 'coach', 'admin'), async (req, res) => {
    try {
        const { reason } = req.body;
        const entry = await DailyEntry.findById(req.params.id);
        if (!entry) return res.status(404).json({ message: 'Entry not found' });

        entry.status = 'rejected';
        entry.ap_id = req.user._id;
        await entry.save();

        if (reason) {
            const comment = new Comment({
                entry_id: entry._id,
                user_id: req.user._id,
                role: req.user.role,
                message: `Rejected: ${reason}`
            });
            await comment.save();
        }

        res.json(entry);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   POST /api/entries/comment
// @desc    Add feedback to an entry
router.post('/comment', protect, authorize('ap', 'coach', 'mentor', 'admin'), async (req, res) => {
    try {
        const { entry_id, message } = req.body;
        const comment = new Comment({
            entry_id,
            user_id: req.user._id,
            role: req.user.role,
            message
        });
        await comment.save();
        res.status(201).json(comment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/entries/comments/:entryId
// @desc    Get comments for a specific entry
router.get('/comments/:entryId', protect, async (req, res) => {
    try {
        const comments = await Comment.find({ entry_id: req.params.entryId })
            .populate('user_id', 'name')
            .sort({ created_at: 1 });
        res.json(comments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
