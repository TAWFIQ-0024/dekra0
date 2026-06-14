const prisma = require('../prisma/client');

// POST /api/controles — technicien saisit résultat
const createControle = async (req, res) => {
  try {
    const { reservationId, resultat, observations, kilometrage, prochainControle } = req.body;

    const reservation = await prisma.reservation.findUnique({
      where: { id: parseInt(reservationId) },
      include: { controle: true }
    });
    if (!reservation) return res.status(404).json({ message: 'Réservation non trouvée' });
    if (reservation.controle) return res.status(409).json({ message: 'Contrôle déjà enregistré pour cette réservation' });

    const controle = await prisma.controle.create({
      data: {
        reservationId: parseInt(reservationId),
        technicienId: req.user.id,
        resultat,
        observations,
        kilometrage: kilometrage ? parseInt(kilometrage) : null,
        prochainControle: prochainControle ? new Date(prochainControle) : null,
      },
      include: {
        reservation: { include: { client: true, vehicule: true } },
        technicien: { select: { nom: true, prenom: true } }
      }
    });

    // Mettre à jour statut réservation → TERMINEE
    await prisma.reservation.update({
      where: { id: parseInt(reservationId) },
      data: { statut: 'TERMINEE' }
    });

    res.status(201).json({ message: 'Contrôle enregistré avec succès', controle });
  } catch (error) {
    console.error('Create controle error:', error);
    res.status(500).json({ message: 'Erreur enregistrement contrôle' });
  }
};

// GET /api/controles/:id
const getControleById = async (req, res) => {
  try {
    const controle = await prisma.controle.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        reservation: { include: { client: { select: { nom: true, prenom: true, email: true } }, vehicule: true } },
        technicien: { select: { nom: true, prenom: true } }
      }
    });
    if (!controle) return res.status(404).json({ message: 'Contrôle non trouvé' });
    res.json(controle);
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération contrôle' });
  }
};

// GET /api/controles — historique pour client
const getMyControles = async (req, res) => {
  try {
    const controles = await prisma.controle.findMany({
      where: { reservation: { clientId: req.user.id } },
      include: {
        reservation: { include: { vehicule: true } },
        technicien: { select: { nom: true, prenom: true } }
      },
      orderBy: { dateControle: 'desc' }
    });
    res.json(controles);
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération historique' });
  }
};

module.exports = { createControle, getControleById, getMyControles };
