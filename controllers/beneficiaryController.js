const BeneficiaryApplication = require('../models/BeneficiaryApplication');
const Donation = require('../models/Donation');

exports.apply = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { fullName, reason } = req.body;
        const documents = req.files ? req.files.map(f => f.path) : [];

        const existing = await BeneficiaryApplication.findOne({ user: userId, status: 'pending' });
        if (existing) {
            return res.status(400).json({ message: 'You already have a pending application' });
        }

        const application = new BeneficiaryApplication({
            user: userId,
            fullName,
            reason,
            documents
        });
        await application.save();
        res.status(201).json({ message: 'Application submitted successfully', application });
    } catch (err) {
        res.status(500).json({ message: 'Error submitting application', error: err.message });
    }
};

exports.uploadProof = async (req, res) => {
    try {
        const { donationId } = req.params;
        const donation = await Donation.findById(donationId).populate('campaignId');
        
        if (!donation) {
            return res.status(404).json({ message: 'Donation not found' });
        }

        if (donation.campaignId.creator.toString() !== req.user.userId) {
            return res.status(403).json({ message: 'Not authorized to upload proof for this donation' });
        }

        if (!req.file) {
            return res.status(400).json({ message: 'Proof document is required' });
        }

        donation.proofDocument = req.file.path;
        donation.status = 'used';
        await donation.save();

        res.json({ message: 'Proof uploaded successfully', donation });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
