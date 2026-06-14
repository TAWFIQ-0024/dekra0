// controle.routes.js
const express = require('express');
const router = express.Router();
const { createControle, getControleById, getMyControles } = require('../controllers/controle.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.use(authenticate);
router.get('/', getMyControles);
router.get('/:id', getControleById);
router.post('/', authorize('TECHNICIEN', 'ADMIN'), createControle);

module.exports = router;
