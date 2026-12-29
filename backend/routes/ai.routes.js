const router = require('express').Router();
const ctrl = require('../controllers/ai.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { aiLimiter } = require('../middleware/rateLimit.middleware');

router.get('/status', ctrl.getStatus);
router.post('/generate', authenticate, aiLimiter, ctrl.generate);

module.exports = router;
