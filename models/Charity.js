const mongoose = require('mongoose');

const charitySchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    registrationNumber: { type: String, required: true },
    documents: { type: String, required: true },
    logo: { type: String },
    isVerified: { type: Boolean, default: false },
    totalDonationsReceived: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Charity', charitySchema);
