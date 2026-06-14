const express = require('express');
const router = express.Router();
const { getMyReservations, getTodayReservations, createReservation, updateStatut, cancelReservation } = require('../controllers/reservation.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.use(authenticate);
router.get('/', getMyReservations);
router.get('/today', authorize('TECHNICIEN', 'ADMIN'), getTodayReservations);
router.post('/', authorize('CLIENT'), createReservation);
router.put('/:id/statut', authorize('ADMIN', 'TECHNICIEN'), updateStatut);
router.put('/:id/annuler', authorize('CLIENT'), cancelReservation);

module.exports = router;
