const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    goalAmount: { type: Number, required: true },
    raisedAmount: { type: Number, default: 0 },
    category: { type: String, required: true },
    image: { type: String },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    aadharNumber: { type: String }, // Made optional as it might be a charity
    proofDocument: { type: String },
    supportingDetails: { type: String },
    isVerified: { type: Boolean, default: false },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    updates: [{
        content: String,
        date: { type: Date, default: Date.now }
    }],
    fundraiserType: { type: String, enum: ['yourself', 'someone_else', 'charity'], default: 'yourself' }, // NEW
    beneficiaryName: { type: String }, // NEW
    linkedCharity: { type: mongoose.Schema.Types.ObjectId, ref: 'Charity' }, // NEW
    bankDetails: { // NEW
        accountNumber: String,
        ifsc: String,
        accountHolderName: String,
        bankName: String
    },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Campaign', campaignSchema);
