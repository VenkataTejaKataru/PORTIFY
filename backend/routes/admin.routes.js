const router = require('express').Router();
const ctrl = require('../controllers/admin.controller');
const { authenticate, requireRole } = require('../middleware/auth.middleware');

router.use(authenticate, requireRole('ADMIN'));
router.get('/stats', ctrl.getStats);
router.get('/users', ctrl.listUsers);
router.patch('/users/:id', ctrl.updateUserRoleOrPlan);
router.get('/portfolios', ctrl.listPortfolios);
router.patch('/templates/:id', ctrl.updateTemplate);
router.get('/logs', ctrl.listActivityLogs);

module.exports = router;
