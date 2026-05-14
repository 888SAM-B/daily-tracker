const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/users
// @desc    Get all users (Admin) or relevant users for Coach/AP
router.get('/', protect, async (req, res) => {
    try {
        let query = {};
        if (req.user.role === 'coach' || req.user.role === 'mentor') {
            // Mentor and Coach see all regular users
            query = { role: 'user' };
        } else if (req.user.role === 'ap') {
            query = { ap_id: req.user._id };
        } else if (req.user.role === 'admin') {
            query = {};
        } else {
            return res.status(403).json({ message: 'Access denied' });
        }

        const users = await User.find(query).select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   PUT /api/users/assign
// @desc    Assign user to Coach/AP/Mentor or Update Role (Admin)
router.put('/assign', protect, authorize('admin'), async (req, res) => {
    try {
        const { userId, coachId, apId, mentorId, role } = req.body;
        const user = await User.findById(userId);
        
        if (!user) return res.status(404).json({ message: 'User not found' });

        if (coachId !== undefined) user.coach_id = coachId || null;
        if (apId !== undefined) user.ap_id = apId || null;
        if (mentorId !== undefined) user.mentor_id = mentorId || null;
        if (role) user.role = role;

        await user.save();
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   PUT /api/users/:id
// @desc    Update user details (Admin)
router.put('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const { name, email, role, age, gender, mobile } = req.body;
        const user = await User.findById(req.params.id);
        
        if (!user) return res.status(404).json({ message: 'User not found' });

        if (name)   user.name   = name;
        if (email)  user.email  = email;
        if (age)    user.age    = age;
        if (gender) user.gender = gender;
        if (mobile) user.mobile = mobile;
        if (role && user.role !== 'admin') user.role = role;

        await user.save();
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   DELETE /api/users/:id
// @desc    Delete a user (Admin)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        if (user.role === 'admin') {
            return res.status(403).json({ message: 'System Administrator cannot be deleted' });
        }

        await User.findByIdAndDelete(req.params.id);
        res.json({ message: 'User removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
