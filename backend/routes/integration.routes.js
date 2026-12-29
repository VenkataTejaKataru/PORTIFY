const router = require('express').Router();
const ctrl = require('../controllers/integration.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { upload } = require('../middleware/upload.middleware');

router.get('/status', ctrl.integrationStatus);
router.get('/github/:username', ctrl.importGitHub);
router.post('/upload', authenticate, upload.single('image'), ctrl.uploadImage);

module.exports = router;
