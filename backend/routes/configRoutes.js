const express = require('express');
const router = express.Router();
const Config = require('../models/Config');
const { protect, authorize } = require('../middleware/auth');

// @route   POST /api/config/global
// @desc    Set global config for a week (Mentor/Admin only)
router.post('/global', protect, authorize('mentor', 'admin'), async (req, res) => {
    try {
        const { week, config } = req.body;
        let globalConfig = await Config.findOne({ type: 'global', week });

        if (globalConfig) {
            globalConfig.config = config;
        } else {
            globalConfig = new Config({ type: 'global', week, config });
        }

        await globalConfig.save();
        res.status(201).json(globalConfig);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   POST /api/config/user/:userId
// @desc    AP/Coach sets prescribed values for an individual user
router.post('/user/:userId', protect, authorize('ap', 'coach', 'mentor', 'admin'), async (req, res) => {
    try {
        const { week, config } = req.body;
        const userId = req.params.userId;

        let userConfig = await Config.findOne({ type: 'user', user_id: userId, week });

        if (userConfig) {
            userConfig.config = config;
        } else {
            userConfig = new Config({ type: 'user', user_id: userId, week, config });
        }

        await userConfig.save();
        res.status(201).json(userConfig);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/config/week/:week
// @desc    Get resolved config for the logged-in user (User > Global)
router.get('/week/:week', protect, async (req, res) => {
    try {
        const week = parseInt(req.params.week);
        let config = await Config.findOne({ type: 'user', user_id: req.user._id, week, is_active: true });

        if (!config) {
            config = await Config.findOne({ type: 'global', week });
        }

        res.json(config);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/config/user/:userId/week/:week
// @desc    AP/Coach fetches the prescribed config for a specific user
router.get('/user/:userId/week/:week', protect, authorize('ap', 'coach', 'mentor', 'admin'), async (req, res) => {
    try {
        const week = parseInt(req.params.week);
        let config = await Config.findOne({ type: 'user', user_id: req.params.userId, week, is_active: true });

        if (!config) {
            config = await Config.findOne({ type: 'global', week });
        }

        res.json(config);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
