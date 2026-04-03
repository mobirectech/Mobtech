// server.js
const express = require('express');
const cors = require('cors');
const connectDB = require('./database');

// Import Models
const JobApplication = require('./models/JobApplication');
const Product = require('./models/Product');
const Notice = require('./models/Notice');
const GovtLink = require('./models/GovtLink');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to Database
connectDB();

// ============ TEST ROUTE ============
app.get('/api/test', (req, res) => {
    res.json({ message: 'API is working!', timestamp: new Date() });
});

// ============ JOB APPLICATIONS API ============

// Get all job applications
app.get('/api/job-applications', async (req, res) => {
    try {
        const applications = await JobApplication.find().sort({ appliedDate: -1 });
        res.json({ success: true, count: applications.length, data: applications });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get single job application
app.get('/api/job-applications/:id', async (req, res) => {
    try {
        const application = await JobApplication.findById(req.params.id);
        if (!application) return res.status(404).json({ success: false, error: 'Not found' });
        res.json({ success: true, data: application });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Search by Token ID or Mobile
app.get('/api/job-applications/search', async (req, res) => {
    try {
        const { tokenId, mobile } = req.query;
        let query = {};
        
        if (tokenId) query = { tokenId: tokenId };
        else if (mobile) query = { contactNumber: mobile };
        else return res.status(400).json({ success: false, error: 'Provide tokenId or mobile' });
        
        const applications = await JobApplication.find(query);
        res.json({ success: true, count: applications.length, data: applications });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create new job application
app.post('/api/job-applications', async (req, res) => {
    try {
        console.log('📝 Creating job application:', req.body);
        const application = new JobApplication(req.body);
        await application.save();
        console.log('✅ Application saved with ID:', application._id);
        res.status(201).json({ success: true, data: application });
    } catch (error) {
        console.error('❌ Error saving application:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update application status
app.put('/api/job-applications/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const application = await JobApplication.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
        if (!application) return res.status(404).json({ success: false, error: 'Not found' });
        res.json({ success: true, data: application });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete application
app.delete('/api/job-applications/:id', async (req, res) => {
    try {
        await JobApplication.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ============ PRODUCTS API ============
app.get('/api/products', async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.json({ success: true, data: products });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/products', async (req, res) => {
    try {
        const product = new Product(req.body);
        await product.save();
        res.status(201).json({ success: true, data: product });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.put('/api/products/:id', async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json({ success: true, data: product });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.delete('/api/products/:id', async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Deleted' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ============ NOTICES API ============
app.get('/api/notices', async (req, res) => {
    try {
        const notices = await Notice.find().sort({ date: -1 });
        res.json({ success: true, data: notices });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/notices', async (req, res) => {
    try {
        const notice = new Notice(req.body);
        await notice.save();
        res.status(201).json({ success: true, data: notice });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.put('/api/notices/:id', async (req, res) => {
    try {
        const notice = await Notice.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json({ success: true, data: notice });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.delete('/api/notices/:id', async (req, res) => {
    try {
        await Notice.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Deleted' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ============ GOVT LINKS API ============
app.get('/api/govt-links', async (req, res) => {
    try {
        const links = await GovtLink.find();
        res.json({ success: true, data: links });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/govt-links', async (req, res) => {
    try {
        const link = new GovtLink(req.body);
        await link.save();
        res.status(201).json({ success: true, data: link });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.put('/api/govt-links/:id', async (req, res) => {
    try {
        const link = await GovtLink.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json({ success: true, data: link });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.delete('/api/govt-links/:id', async (req, res) => {
    try {
        await GovtLink.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Deleted' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`\n🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 Test API: http://localhost:${PORT}/api/test`);
    console.log(`📝 Job Applications API: http://localhost:${PORT}/api/job-applications\n`);
});