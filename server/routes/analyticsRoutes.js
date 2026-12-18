const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/overview', analyticsController.getOverview);
router.get('/productivity', analyticsController.getProductivity);
router.get('/distribution', analyticsController.getDistribution);

module.exports = router;
