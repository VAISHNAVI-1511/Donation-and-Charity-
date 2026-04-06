const express = require('express');
const router = express.Router();
const beneficiaryController = require('../controllers/beneficiaryController');
const { auth } = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');

// Configure multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

router.post('/apply', auth, upload.array('documents', 5), beneficiaryController.apply);
router.post('/upload-proof/:donationId', auth, upload.single('proofDocument'), beneficiaryController.uploadProof);

module.exports = router;
