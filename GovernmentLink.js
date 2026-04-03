// models/GovtLink.js
const mongoose = require('mongoose');

const GovtLinkSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    url: {
        type: String,
        required: true
    },
    category: {
        type: String,
        default: 'General'
    },
    clicks: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('GovtLink', GovtLinkSchema);