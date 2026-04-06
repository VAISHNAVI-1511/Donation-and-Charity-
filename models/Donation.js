const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
    donorName: { type: String, required: true },
    amount: { type: Number, required: true },
    campaignId: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign' }, // Optional now
    charityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Charity' }, // NEW
    message: { type: String },
    donationType: { type: String, enum: ['once', 'monthly'], default: 'once' },
    paymentMethod: { type: String, enum: ['gpay', 'card', 'debit', 'razorpay'], required: true },
    razorpayOrderId: { type: String }, // NEW
    razorpayPaymentId: { type: String }, // NEW
    isAnonymous: { type: Boolean, default: false },
    wantsUpdates: { type: Boolean, default: false },
    thankYouSent: { type: Boolean, default: false }, // NEW
    status: { type: String, enum: ['pending', 'approved', 'completed', 'used', 'failed'], default: 'pending' },
    proofDocument: { type: String },
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Donation', donationSchema);
