const prisma = require('../prisma/client');

const getStats = async (req, res) => {
  try {
    const [
      totalClients, totalTechniciens,
      totalReservations, totalVehicules,
      reservationsParStatut, controlesParResultat,
      reservationsRecentes
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'CLIENT' } }),
      prisma.user.count({ where: { role: 'TECHNICIEN' } }),
      prisma.reservation.count(),
      prisma.vehicule.count(),
      prisma.reservation.groupBy({ by: ['statut'], _count: { statut: true } }),
      prisma.controle.groupBy({ by: ['resultat'], _count: { resultat: true } }),
      prisma.reservation.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          client: { select: { nom: true, prenom: true, email: true } },
          vehicule: { select: { marque: true, modele: true, immatriculation: true } },
          controle: { select: { resultat: true } }
        }
      })
    ]);
    res.json({
      totaux: { clients: totalClients, techniciens: totalTechniciens, reservations: totalReservations, vehicules: totalVehicules },
      reservationsParStatut,
      controlesParResultat,
      reservationsRecentes
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ message: 'Erreur récupération statistiques' });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const { role, page = 1, limit = 50 } = req.query;
    const where = role ? { role } : {};
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: { id: true, nom: true, prenom: true, email: true, telephone: true, role: true, createdAt: true, _count: { select: { vehicules: true, reservations: true } } },
        skip: (page - 1) * parseInt(limit),
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' }
      }),
      prisma.user.count({ where })
    ]);
    res.json({ users, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération utilisateurs' });
  }
};

const createUser = async (req, res) => {
  try {
    const bcrypt = require('bcryptjs');
    const { nom, prenom, email, password, telephone, role } = req.body;
    if (!nom || !prenom || !email || !password) {
      return res.status(400).json({ message: 'Champs obligatoires manquants' });
    }
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ message: 'Email déjà utilisé' });
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { nom, prenom, email, password: hashedPassword, telephone, role: role || 'TECHNICIEN' },
      select: { id: true, nom: true, prenom: true, email: true, role: true, createdAt: true, _count: { select: { vehicules: true, reservations: true } } }
    });
    res.status(201).json({ message: 'Utilisateur créé', user });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: 'Erreur création utilisateur' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    if (userId === req.user.id) return res.status(400).json({ message: 'Impossible de supprimer votre propre compte' });

    // Cascade manual: controles → reservations → vehicules → user
    const userReservations = await prisma.reservation.findMany({ where: { clientId: userId }, select: { id: true } });
    const reservationIds = userReservations.map(r => r.id);
    if (reservationIds.length > 0) {
      await prisma.controle.deleteMany({ where: { reservationId: { in: reservationIds } } });
      await prisma.reservation.deleteMany({ where: { id: { in: reservationIds } } });
    }
    // Delete controles where user is technicien
    await prisma.controle.deleteMany({ where: { technicienId: userId } });
    await prisma.vehicule.deleteMany({ where: { proprietaireId: userId } });
    await prisma.user.delete({ where: { id: userId } });
    res.json({ message: 'Utilisateur supprimé avec succès' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Erreur suppression utilisateur' });
  }
};

const getAllReservations = async (req, res) => {
  try {
    const { statut, page = 1, limit = 50 } = req.query;
    const where = statut ? { statut } : {};
    const [reservations, total] = await Promise.all([
      prisma.reservation.findMany({
        where,
        include: {
          client: { select: { nom: true, prenom: true, email: true, telephone: true } },
          vehicule: true,
          controle: { include: { technicien: { select: { nom: true, prenom: true } } } }
        },
        skip: (page - 1) * parseInt(limit),
        take: parseInt(limit),
        orderBy: { dateRdv: 'desc' }
      }),
      prisma.reservation.count({ where })
    ]);
    res.json({ reservations, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération réservations' });
  }
};

module.exports = { getStats, getAllUsers, createUser, deleteUser, getAllReservations };
