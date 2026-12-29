const router = require('express').Router();
const ctrl = require('../controllers/template.controller');

router.get('/', ctrl.listTemplates);
router.get('/:slug', ctrl.getTemplateBySlug);

module.exports = router;
