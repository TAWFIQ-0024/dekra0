const express = require('express');
const router = express.Router();
const { getMyVehicules, getVehiculeById, createVehicule, updateVehicule, deleteVehicule } = require('../controllers/vehicule.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.use(authenticate);
router.get('/', getMyVehicules);
router.get('/:id', getVehiculeById);
router.post('/', authorize('CLIENT'), createVehicule);
router.put('/:id', authorize('CLIENT'), updateVehicule);
router.delete('/:id', authorize('CLIENT'), deleteVehicule);

module.exports = router;
