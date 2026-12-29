const router = require('express').Router();
const ctrl = require('../controllers/analytics.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.post('/track', ctrl.trackPublicEvent);

router.use(authenticate);
router.get('/overview', ctrl.getOverview);
router.get('/activity', ctrl.getRecentActivity);

module.exports = router;
