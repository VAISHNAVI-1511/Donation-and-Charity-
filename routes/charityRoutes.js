const express = require('express');
const router = express.Router();
const { 
    registerCharity, 
    getVerifiedCharities, 
    getCharityById,
    getAllCharities
} = require('../controllers/charityController');
const { auth, admin } = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: './uploads/',
    filename: (req, file, cb) => {
        cb(null, `charity-${Date.now()}${path.extname(file.originalname)}`);
    }
});
const upload = multer({ storage });

const cpUpload = upload.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'documents', maxCount: 1 }
]);

router.post('/register', cpUpload, registerCharity);
router.get('/', getVerifiedCharities);
router.get('/all', auth, admin, getAllCharities); // For admin dashboard
router.get('/:id', getCharityById);

module.exports = router;
