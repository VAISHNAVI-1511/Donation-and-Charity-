const Charity = require('../models/Charity');

// Register a new charity application
async function registerCharity(req, res) {
    try {
        const { name, description, category, registrationNumber } = req.body;
        
        let logo = null;
        let documents = null;

        if (req.files) {
            if (req.files.logo && req.files.logo[0]) logo = req.files.logo[0].path;
            if (req.files.documents && req.files.documents[0]) documents = req.files.documents[0].path;
        }

        const charity = new Charity({
            name,
            description,
            category,
            registrationNumber,
            logo,
            documents
        });

        await charity.save();
        res.status(201).json({ message: 'Charity registered successfully. Pending admin approval.', charity });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

// Get all verified charities
async function getVerifiedCharities(req, res) {
    try {
        const charities = await Charity.find({ isVerified: true }).sort({ createdAt: -1 });
        res.json(charities);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

// Get single charity by ID
async function getCharityById(req, res) {
    try {
        const charity = await Charity.findById(req.params.id);
        if (!charity) return res.status(404).json({ message: 'Charity not found' });
        res.json(charity);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

// Admin: Get all charities including pending
async function getAllCharities(req, res) {
    try {
        const charities = await Charity.find().sort({ createdAt: -1 });
        res.json(charities);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

module.exports = {
    registerCharity,
    getVerifiedCharities,
    getCharityById,
    getAllCharities
};
