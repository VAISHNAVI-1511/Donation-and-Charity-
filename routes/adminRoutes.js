const express = require('express');
const router = express.Router();
const { auth, admin } = require('../middleware/authMiddleware');
const User = require('../models/User');
const Campaign = require('../models/Campaign');
const Donation = require('../models/Donation');
const BeneficiaryApplication = require('../models/BeneficiaryApplication');
const Report = require('../models/Report');
const Charity = require('../models/Charity'); // NEW

// Admin Stats
router.get('/stats', auth, admin, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalCampaigns = await Campaign.countDocuments();
        const donations = await Donation.find();
        const totalDonations = donations.reduce((sum, d) => sum + d.amount, 0);

        res.json({ totalUsers, totalCampaigns, totalDonations });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Manage Campaigns (Delete fake/expired)
router.delete('/campaigns/:id', auth, admin, async (req, res) => {
    try {
        await Campaign.findByIdAndDelete(req.params.id);
        res.json({ message: 'Campaign deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// View all applications
router.get('/applications', auth, admin, async (req, res) => {
    try {
        const apps = await BeneficiaryApplication.find().populate('user', 'name email');
        res.json(apps);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Approve/Reject Application
router.put('/applications/:id', auth, admin, async (req, res) => {
    try {
        const { status } = req.body;
        const app = await BeneficiaryApplication.findById(req.params.id);
        if (!app) return res.status(404).json({ message: 'Application not found' });
        
        app.status = status;
        await app.save();

        if (status === 'approved') {
            await User.findByIdAndUpdate(app.user, { isVerified: true });
        } else if (status === 'rejected') {
            await User.findByIdAndUpdate(app.user, { isVerified: false });
        }

        res.json({ message: `Application ${status}`, app });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// View all donations
router.get('/donations', auth, admin, async (req, res) => {
    try {
        const donations = await Donation.find().populate('campaignId', 'title');
        res.json(donations);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Release funds / modify donation status
router.put('/donations/:id/release', auth, admin, async (req, res) => {
    try {
        const { status } = req.body; // should be 'approved' or 'completed'
        const donation = await Donation.findByIdAndUpdate(req.params.id, { status }, { new: true });
        if (!donation) return res.status(404).json({ message: 'Donation not found' });
        res.json({ message: `Donation status updated to ${status}`, donation });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// View all reports
router.get('/reports', auth, admin, async (req, res) => {
    try {
        const reports = await Report.find().populate('reportedBy', 'name email').populate('campaignId', 'title');
        res.json(reports);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Verify Campaign
router.put('/verify-campaign/:id', auth, admin, async (req, res) => {
    try {
        const campaign = await Campaign.findByIdAndUpdate(req.params.id, {
            isVerified: true,
            status: 'approved'
        }, { new: true });
        if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
        res.json({ message: 'Campaign approved successfully', campaign });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Reject Campaign
router.put('/reject-campaign/:id', auth, admin, async (req, res) => {
    try {
        const campaign = await Campaign.findByIdAndUpdate(req.params.id, {
            isVerified: false,
            status: 'rejected'
        }, { new: true });
        if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
        res.json({ message: 'Campaign rejected', campaign });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Verify Charity
router.put('/verify-charity/:id', auth, admin, async (req, res) => {
    try {
        const charity = await Charity.findByIdAndUpdate(req.params.id, {
            isVerified: true
        }, { new: true });
        if (!charity) return res.status(404).json({ message: 'Charity not found' });
        res.json({ message: 'Charity approved successfully', charity });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Reject Charity
router.put('/reject-charity/:id', auth, admin, async (req, res) => {
    try {
        const charity = await Charity.findByIdAndUpdate(req.params.id, {
            isVerified: false
        }, { new: true });
        if (!charity) return res.status(404).json({ message: 'Charity not found' });
        res.json({ message: 'Charity rejected', charity });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
