const prisma = require('../prisma/client');

const getMyVehicules = async (req, res) => {
  try {
    const vehicules = await prisma.vehicule.findMany({
      where: { proprietaireId: req.user.id },
      include: {
        reservations: {
          orderBy: { dateRdv: 'desc' },
          take: 1,
          include: { controle: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(vehicules);
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération véhicules' });
  }
};

const getVehiculeById = async (req, res) => {
  try {
    const vehicule = await prisma.vehicule.findFirst({
      where: { id: parseInt(req.params.id), proprietaireId: req.user.id },
      include: {
        reservations: {
          orderBy: { dateRdv: 'desc' },
          include: { controle: { include: { technicien: { select: { nom: true, prenom: true } } } } }
        }
      }
    });
    if (!vehicule) return res.status(404).json({ message: 'Véhicule non trouvé' });
    res.json(vehicule);
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération véhicule' });
  }
};

const createVehicule = async (req, res) => {
  try {
    const { immatriculation, marque, modele, annee, carteGrise } = req.body;
    if (!immatriculation || !marque || !modele || !annee) {
      return res.status(400).json({ message: 'Champs obligatoires manquants' });
    }
    const existing = await prisma.vehicule.findUnique({ where: { immatriculation } });
    if (existing) return res.status(409).json({ message: 'Immatriculation déjà enregistrée' });
    const vehicule = await prisma.vehicule.create({
      data: { immatriculation, marque, modele, annee: parseInt(annee), carteGrise, proprietaireId: req.user.id }
    });
    res.status(201).json({ message: 'Véhicule ajouté avec succès', vehicule });
  } catch (error) {
    res.status(500).json({ message: 'Erreur création véhicule' });
  }
};

const updateVehicule = async (req, res) => {
  try {
    const { marque, modele, annee, carteGrise } = req.body;
    const vehicule = await prisma.vehicule.findFirst({
      where: { id: parseInt(req.params.id), proprietaireId: req.user.id }
    });
    if (!vehicule) return res.status(404).json({ message: 'Véhicule non trouvé' });
    const updated = await prisma.vehicule.update({
      where: { id: parseInt(req.params.id) },
      data: { marque, modele, annee: parseInt(annee), carteGrise }
    });
    res.json({ message: 'Véhicule mis à jour', vehicule: updated });
  } catch (error) {
    res.status(500).json({ message: 'Erreur mise à jour véhicule' });
  }
};

const deleteVehicule = async (req, res) => {
  try {
    const vehicule = await prisma.vehicule.findFirst({
      where: { id: parseInt(req.params.id), proprietaireId: req.user.id },
      include: { reservations: { select: { id: true } } }
    });
    if (!vehicule) return res.status(404).json({ message: 'Véhicule non trouvé' });
    if (vehicule.reservations.length > 0) {
      return res.status(400).json({ message: 'Impossible de supprimer un véhicule ayant des réservations' });
    }
    await prisma.vehicule.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Véhicule supprimé' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur suppression véhicule' });
  }
};

module.exports = { getMyVehicules, getVehiculeById, createVehicule, updateVehicule, deleteVehicule };
