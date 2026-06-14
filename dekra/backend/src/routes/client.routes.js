const express = require('express');
const router = express.Router();
const prisma = require('../prisma/client');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// GET /api/clients/profile — get own profile with stats
router.get('/profile', authenticate, authorize('CLIENT'), async (req, res) => {
  try {
    const client = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true, nom: true, prenom: true, email: true, telephone: true, createdAt: true,
        _count: { select: { vehicules: true, reservations: true } }
      }
    });
    res.json(client);
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération profil' });
  }
});

module.exports = router;
