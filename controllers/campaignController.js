const Campaign = require('../models/Campaign');
const Donation = require('../models/Donation');
const User = require('../models/User');
const Report = require('../models/Report');

async function createCampaign(req, res) {
    try {
        const { title, description, goalAmount, category, aadharNumber, supportingDetails, fundraiserType, beneficiaryName, linkedCharity, bankDetails } = req.body;
        
        let image = '';
        let proofDocument = '';
        
        if (req.files) {
            if (req.files.image && req.files.image[0]) {
                image = `/uploads/${req.files.image[0].filename}`;
            }
            if (req.files.proofDocument && req.files.proofDocument[0]) {
                proofDocument = `/uploads/${req.files.proofDocument[0].filename}`;
            }
        }

        const campaign = new Campaign({
            title,
            description,
            goalAmount,
            category,
            image,
            aadharNumber,
            proofDocument,
            supportingDetails,
            fundraiserType,
            beneficiaryName,
            linkedCharity: linkedCharity || null,
            bankDetails: typeof bankDetails === 'string' ? JSON.parse(bankDetails) : bankDetails,
            creator: req.user.userId || req.user.id,
            isVerified: false,
            status: 'pending'
        });
        await campaign.save();
        res.status(201).json(campaign);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

async function getAllCampaigns(req, res) {
    try {
        const { search, category, limit } = req.query;
        let query = {};
        
        if (category) query.category = category;
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        let findQuery = Campaign.find(query).populate('creator', 'name isVerified').sort({ createdAt: -1 });
        if (limit) findQuery = findQuery.limit(parseInt(limit));

        const campaigns = await findQuery;
        res.json(campaigns);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

async function getCampaignById(req, res) {
    try {
        const campaign = await Campaign.findById(req.params.id).populate('creator', 'name isVerified');
        if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
        res.json(campaign);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

async function getUserDashboardStats(req, res) {
    try {
        const userId = req.user.id;
        
        // Count campaigns created by user
        const campaigns = await Campaign.find({ creator: userId });
        const campaignIds = campaigns.map(c => c._id);
        
        // Total donations received in these campaigns
        const totalRaised = campaigns.reduce((sum, c) => sum + c.raisedAmount, 0);
        
        // Total unique donors for these campaigns
        const donations = await Donation.find({ campaignId: { $in: campaignIds } });
        const totalDonors = new Set(donations.map(d => d.donorName)).size;

        res.json({
            campaignCount: campaigns.length,
            totalRaised,
            totalDonors,
            campaigns: campaigns // optionally return the campaigns list too
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

async function reportCampaign(req, res) {
    try {
        const { reason } = req.body;
        const report = new Report({
            campaignId: req.params.id,
            reportedBy: req.user.userId || req.user.id,
            reason
        });
        await report.save();
        res.status(201).json({ message: 'Report submitted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

module.exports = { 
    createCampaign, 
    getAllCampaigns, 
    getCampaignById, 
    getUserDashboardStats,
    reportCampaign
};
