const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// Get all feedback (Admin only)
router.get('/all', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const feedbacks = await Feedback.find().populate('userId', 'name email').sort({ createdAt: -1 });
        res.json(feedbacks);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get user's feedback
router.get('/my', authMiddleware, async (req, res) => {
    try {
        const feedbacks = await Feedback.find({ userId: req.user.id }).sort({ createdAt: -1 });
        res.json(feedbacks);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Create feedback
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { rating, message } = req.body;
        const feedback = new Feedback({
            userId: req.user.id,
            rating,
            message
        });
        await feedback.save();
        res.status(201).json(feedback);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete feedback
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const feedback = await Feedback.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });
        if (!feedback) {
            return res.status(404).json({ message: 'Feedback not found' });
        }
        res.json({ message: 'Feedback deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;