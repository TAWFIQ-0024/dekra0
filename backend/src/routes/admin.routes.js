const express = require('express');
const router = express.Router();
const { getStats, getAllUsers, createUser, deleteUser, getAllReservations } = require('../controllers/admin.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.use(authenticate, authorize('ADMIN'));
router.get('/stats', getStats);
router.get('/users', getAllUsers);
router.post('/users', createUser);
router.delete('/users/:id', deleteUser);
router.get('/reservations', getAllReservations);

module.exports = router;
