const express = require('express');
const router = express.Router();
const { 
    createCampaign, 
    getAllCampaigns, 
    getCampaignById, 
    getUserDashboardStats,
    reportCampaign
} = require('../controllers/campaignController');
const { auth } = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: './uploads/',
    filename: (req, file, cb) => {
        cb(null, `campaign-${Date.now()}${path.extname(file.originalname)}`);
    }
});
const upload = multer({ storage });

const cpUpload = upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'proofDocument', maxCount: 1 }
]);

router.get('/user-stats', auth, getUserDashboardStats);
router.post('/', auth, cpUpload, createCampaign);
router.get('/', getAllCampaigns);
router.get('/:id', getCampaignById);
router.post('/:id/report', auth, reportCampaign);

module.exports = router;
