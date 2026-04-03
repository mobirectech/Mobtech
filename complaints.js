const express = require('express');
const router = express.Router();
const Complaint = require('../models/Complaint');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// Get user's complaints
router.get('/my', authMiddleware, async (req, res) => {
    try {
        const complaints = await Complaint.find({ userId: req.user.id }).sort({ createdAt: -1 });
        res.json(complaints);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get all complaints (Admin only)
router.get('/all', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const complaints = await Complaint.find().populate('userId', 'name email').sort({ createdAt: -1 });
        res.json(complaints);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Create complaint
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { subject, message } = req.body;
        const complaint = new Complaint({
            userId: req.user.id,
            subject,
            message
        });
        await complaint.save();
        res.status(201).json(complaint);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Update complaint status (Admin only)
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { status } = req.body;
        const complaint = await Complaint.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }
        res.json(complaint);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete complaint
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const complaint = await Complaint.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });
        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }
        res.json({ message: 'Complaint deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;