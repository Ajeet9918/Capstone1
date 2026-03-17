const express = require('express');
const router  = express.Router();
const { getMyBins, getBinStats, logWaste } = require('../controllers/bins.controller');
const { protect } = require('../middleware/auth.middleware');

// All bin routes are protected
router.use(protect);

router.get('/',          getMyBins);
router.get('/:id/stats', getBinStats);
router.post('/:id/log',  logWaste);

module.exports = router;