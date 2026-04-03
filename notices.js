const express = require('express');
const router = express.Router();
const Notice = require('../models/Notice');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// Get all notices
router.get('/', async (req, res) => {
    try {
        const notices = await Notice.find().sort({ date: -1 });
        res.json(notices);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Create notice (Admin only)
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { title, description } = req.body;
        const notice = new Notice({ title, description });
        await notice.save();
        res.status(201).json(notice);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Update notice (Admin only)
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { title, description } = req.body;
        const notice = await Notice.findByIdAndUpdate(
            req.params.id,
            { title, description },
            { new: true }
        );
        if (!notice) {
            return res.status(404).json({ message: 'Notice not found' });
        }
        res.json(notice);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete notice (Admin only)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const notice = await Notice.findByIdAndDelete(req.params.id);
        if (!notice) {
            return res.status(404).json({ message: 'Notice not found' });
        }
        res.json({ message: 'Notice deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;