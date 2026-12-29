const router = require('express').Router();
const ctrl = require('../controllers/portfolio.controller');
const { authenticate } = require('../middleware/auth.middleware');

// Public route (no auth required)
router.get('/public/:slug', ctrl.getPublicBySlug);

// Protected routes
router.use(authenticate);
router.get('/', ctrl.listMine);
router.get('/check-slug', ctrl.checkSlug);
router.post('/', ctrl.create);
router.get('/:id', ctrl.getById);
router.put('/:id', ctrl.update);
router.patch('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);
router.post('/:id/publish', ctrl.togglePublish);

module.exports = router;
