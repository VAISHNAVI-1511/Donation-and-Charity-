const Donation = require('../models/Donation');
const Campaign = require('../models/Campaign');
const Charity = require('../models/Charity');
const Razorpay = require('razorpay');
const crypto = require('crypto');

// Initialize Razorpay
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});
console.log("RAZORPAY KEY:", process.env.RAZORPAY_KEY_ID);
console.log("RAZORPAY SECRET:", process.env.RAZORPAY_KEY_SECRET);

// Create Order logic (Payment Step 1)
async function createOrder(req, res) {
    try {
        const { amount, campaignId, charityId } = req.body;

        // Verify that the campaign or charity is verified before taking money
        if (campaignId) {
            const campaign = await Campaign.findById(campaignId);
            if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
            if (!campaign.isVerified) return res.status(400).json({ message: 'Campaign is not verified' });
        } else if (charityId) {
            const charity = await Charity.findById(charityId);
            if (!charity) return res.status(404).json({ message: 'Charity not found' });
            if (!charity.isVerified) return res.status(400).json({ message: 'Charity is not verified' });
        } else {
            return res.status(400).json({ message: 'Must provide campaignId or charityId' });
        }

        const options = {
            amount: amount * 100, // Amount in paise
            currency: 'INR',
            receipt: `receipt_${Date.now()}`
        };

        const order = await razorpay.orders.create(options);
        res.json(order);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: err.message });
    }
}

// Verify Payment and Save Donation (Payment Step 2)
async function verifyPayment(req, res) {
    try {
        const { 
            razorpay_order_id, 
            razorpay_payment_id, 
            razorpay_signature, 
            donorName, 
            amount, 
            campaignId, 
            charityId, 
            message, 
            donationType, 
            isAnonymous, 
            wantsUpdates 
        } = req.body;

        // Verify Signature
        const body = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || 'YOUR_SECRET_HERE')
            .update(body.toString())
            .digest("hex");

        if (expectedSignature !== razorpay_signature) {
            return res.status(400).json({ message: "Invalid payment signature" });
        }

        // Signature is valid, save the donation
        const donation = new Donation({
            donorName,
            amount,
            campaignId,
            charityId,
            message,
            donationType,
            paymentMethod: 'razorpay',
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: razorpay_payment_id,
            isAnonymous,
            wantsUpdates,
            status: 'completed'
        });

        await donation.save();

        // Update the recipient's raised/donated amount
        if (campaignId) {
            const campaign = await Campaign.findById(campaignId);
            if (campaign) {
                campaign.raisedAmount += Number(amount);
                await campaign.save();
            }
        } else if (charityId) {
            const charity = await Charity.findById(charityId);
            if (charity) {
                charity.totalDonationsReceived += Number(amount);
                await charity.save();
            }
        }

        res.status(201).json({ message: 'Payment successful', donation });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: err.message });
    }
}

// Send Thank You note (for dashboard)
async function sendThankYou(req, res) {
    try {
        const donation = await Donation.findById(req.params.id);
        if (!donation) return res.status(404).json({ message: 'Donation not found' });
        
        donation.thankYouSent = true;
        await donation.save();
        res.json({ message: 'Thank you sent visually (Simulated email)' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

// Existing methods needed for backward compatibility / viewing
async function getDonationsByCampaign(req, res) {
    try {
        const donations = await Donation.find({ campaignId: req.params.campaignId, status: 'completed' }).sort({ date: -1 });
        res.json(donations);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

async function getTopDonors(req, res) {
    try {
        const topDonors = await Donation.aggregate([
            { $match: { status: 'completed' } },
            {
                $group: {
                    _id: "$donorName",
                    totalDonated: { $sum: "$amount" }
                }
            },
            { $sort: { totalDonated: -1 } },
            { $limit: 5 }
        ]);
        
        const formattedDonors = topDonors.map(d => ({
            donorName: d._id,
            totalDonated: d.totalDonated
        }));

        res.json(formattedDonors);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

// Get Razorpay Key for Frontend
function getRazorpayKey(req, res) {
    res.json({ keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_YOUR_KEY_HERE' });
}

module.exports = { createOrder, verifyPayment, sendThankYou, getDonationsByCampaign, getTopDonors, getRazorpayKey };
