const Config = require('../models/Config');

const calculateScore = async (userId, week, entryData) => {
    let configDoc = await Config.findOne({ 
        user_id: userId, 
        week: week, 
        type: 'user', 
        is_active: true 
    });

    if (!configDoc) {
        configDoc = await Config.findOne({ week: week, type: 'global' });
    }

    if (!configDoc) {
        return { total: 0, breakdown: {}, error: 'No configuration found for this week' };
    }

    const config = configDoc.config;
    let totalScore = 0;
    const breakdown = {};

    for (const key in config) {
        const target = config[key];
        const value = entryData[key];

        // This engine now serves as a "pre-calculation" helper.
        // Even though APs/Coaches give final marks, this can provide a suggested score.
        // For now, we'll keep it simple as the user requested manual scoring.
        
        let earned = 0;
        
        // Simple comparison logic for suggestion (can be expanded)
        if (Array.isArray(target) && Array.isArray(value)) {
            // Compare supplement arrays [1,0,1]
            const targetTotal = target.reduce((a, b) => a + b, 0);
            const valueTotal = value.reduce((a, b) => parseInt(a) + parseInt(b), 0);
            if (valueTotal >= targetTotal && targetTotal > 0) earned = 1; 
        } else if (value === target) {
            earned = 1;
        }

        breakdown[key] = earned;
        // Note: totalScore is not used directly as the final score anymore
    }

    return { total: 0, breakdown };
};

module.exports = { calculateScore };
