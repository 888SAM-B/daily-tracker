const mongoose = require('mongoose');

const configSchema = new mongoose.Schema({
    type: { type: String, enum: ['global', 'user'], required: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Only for type: 'user'
    week: { type: Number, required: true },
    config: { type: mongoose.Schema.Types.Mixed, required: true },
    is_active: { type: Boolean, default: true },
    created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Config', configSchema);
