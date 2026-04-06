const express = require('express');
const router = express.Router();
const { 
    createOrder, 
    verifyPayment, 
    sendThankYou, 
    getDonationsByCampaign, 
    getTopDonors,
    getRazorpayKey // NEW
} = require('../controllers/donationController');

router.get('/razorpay-key', getRazorpayKey); // NEW
router.post('/create-order', createOrder);
router.post('/verify-payment', verifyPayment);
router.post('/:id/thank', sendThankYou);

router.get('/campaign/:campaignId', getDonationsByCampaign);
router.get('/top-donors', getTopDonors);

module.exports = router;
