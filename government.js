const express = require('express');
const router = express.Router();
const GovernmentLink = require('../models/GovernmentLink');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// Get all government links
router.get('/', async (req, res) => {
    try {
        const links = await GovernmentLink.find().sort({ createdAt: -1 });
        res.json(links);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Create government link (Admin only)
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { name, url, category } = req.body;
        const link = new GovernmentLink({ name, url, category });
        await link.save();
        res.status(201).json(link);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Update government link (Admin only)
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { name, url, category } = req.body;
        const link = await GovernmentLink.findByIdAndUpdate(
            req.params.id,
            { name, url, category },
            { new: true }
        );
        if (!link) {
            return res.status(404).json({ message: 'Link not found' });
        }
        res.json(link);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete government link (Admin only)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const link = await GovernmentLink.findByIdAndDelete(req.params.id);
        if (!link) {
            return res.status(404).json({ message: 'Link not found' });
        }
        res.json({ message: 'Link deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;