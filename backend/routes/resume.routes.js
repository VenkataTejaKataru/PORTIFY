const router = require('express').Router();
const ctrl = require('../controllers/resume.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.post('/export-pdf', authenticate, ctrl.exportPdf);

router.use(authenticate);
router.get('/', ctrl.listResumes);
router.post('/', ctrl.createResume);
router.patch('/:id', ctrl.updateResume);
router.delete('/:id', ctrl.deleteResume);

module.exports = router;
