// models/JobApplication.js
const mongoose = require('mongoose');

const JobApplicationSchema = new mongoose.Schema({
    tokenId: {
        type: String,
        required: true,
        unique: true
    },
    fullName: {
        type: String,
        required: true
    },
    fatherName: {
        type: String,
        required: true
    },
    motherName: {
        type: String,
        required: true
    },
    contactNumber: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    address: {
        type: String,
        required: true
    },
    jobPosition: {
        type: String,
        default: 'General'
    },
    diploma: {
        type: String,
        default: 'No'
    },
    diplomaCourse: {
        type: String,
        default: null
    },
    aadhaarUrl: {
        type: String,
        default: null
    },
    panUrl: {
        type: String,
        default: null
    },
    bioUrl: {
        type: String,
        default: null
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected'],
        default: 'pending'
    },
    appliedDate: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Create index for faster searches
JobApplicationSchema.index({ tokenId: 1 });
JobApplicationSchema.index({ contactNumber: 1 });

module.exports = mongoose.model('JobApplication', JobApplicationSchema);