const prisma = require('../prisma/client');
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});

const sendConfirmationEmail = async (user, reservation, vehicule) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: user.email,
      subject: '✅ Confirmation de votre réservation - DEKRA Contrôle Technique',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #1a3a5c; padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">DEKRA Contrôle Technique</h1>
            <p style="color: #a0c4e8;">El Jadida</p>
          </div>
          <div style="padding: 30px; background: #f9f9f9;">
            <h2>Bonjour ${user.prenom} ${user.nom},</h2>
            <p>Votre réservation a été confirmée avec succès.</p>
            <div style="background: white; border-left: 4px solid #1a3a5c; padding: 20px; margin: 20px 0;">
              <p><strong>📅 Date:</strong> ${new Date(reservation.dateRdv).toLocaleDateString('fr-FR')}</p>
              <p><strong>🕐 Heure:</strong> ${reservation.heureRdv}</p>
              <p><strong>🚗 Véhicule:</strong> ${vehicule.marque} ${vehicule.modele} — ${vehicule.immatriculation}</p>
              <p><strong>📋 Statut:</strong> En attente de confirmation</p>
            </div>
            <p>Merci de vous présenter 10 minutes avant votre rendez-vous avec tous vos documents.</p>
            <p style="color: #666;">— L'équipe DEKRA El Jadida</p>
          </div>
        </div>
      `
    });
  } catch (err) {
    console.error('Email send error:', err.message);
  }
};

// GET /api/reservations — client voit ses réservations
const getMyReservations = async (req, res) => {
  try {
    const reservations = await prisma.reservation.findMany({
      where: { clientId: req.user.id },
      include: {
        vehicule: true,
        controle: { include: { technicien: { select: { nom: true, prenom: true } } } }
      },
      orderBy: { dateRdv: 'desc' }
    });
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération réservations' });
  }
};

// GET /api/reservations/today — technicien voit planning du jour
const getTodayReservations = async (req, res) => {
  try {
    // Auto-expire: annuler réservations EN_ATTENTE / CONFIRMEE dont la date+heure est passée
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const currentTime = now.toTimeString().slice(0, 5); // "HH:MM"

    // 1. Réservations de jours passés (toute la journée)
    const pastDayExpired = await prisma.reservation.findMany({
      where: {
        statut: { in: ['EN_ATTENTE', 'CONFIRMEE'] },
        dateRdv: { lt: new Date(todayStr) }
      }
    });

    // 2. Réservations d'aujourd'hui dont l'heure RDV est dépassée de +30 min
    const todayExpired = await prisma.reservation.findMany({
      where: {
        statut: { in: ['EN_ATTENTE', 'CONFIRMEE'] },
        dateRdv: {
          gte: new Date(todayStr),
          lt: new Date(new Date(todayStr).getTime() + 24 * 60 * 60 * 1000)
        }
      }
    });

    const expiredToday = todayExpired.filter(r => {
      const [rHour, rMin] = r.heureRdv.split(':').map(Number);
      const rdvMinutes = rHour * 60 + rMin + 45; // +45 min de tolérance
      const [nowHour, nowMin] = currentTime.split(':').map(Number);
      const nowMinutes = nowHour * 60 + nowMin;
      return nowMinutes > rdvMinutes;
    });

    const allExpired = [...pastDayExpired, ...expiredToday];
    if (allExpired.length > 0) {
      await prisma.reservation.updateMany({
        where: { id: { in: allExpired.map(r => r.id) } },
        data: { statut: 'ANNULEE' }
      });
      console.log(`[Auto-cancel] ${allExpired.length} réservation(s) annulée(s) automatiquement`);
    }

    // Fix timezone: use UTC date string matching
    const todayUTC = new Date();
    const todayStart = new Date(Date.UTC(todayUTC.getFullYear(), todayUTC.getMonth(), todayUTC.getDate(), 0, 0, 0));

    const reservations = await prisma.reservation.findMany({
      where: {
        dateRdv: { gte: todayStart },
        statut: { in: ['CONFIRMEE', 'EN_COURS', 'EN_ATTENTE'] }
      },
      include: {
        client: { select: { nom: true, prenom: true, telephone: true, email: true } },
        vehicule: true,
        controle: true
      },
      orderBy: { heureRdv: 'asc' }
    });
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération planning' });
  }
};

// POST /api/reservations
const createReservation = async (req, res) => {
  try {
    const { vehiculeId, dateRdv, heureRdv, notes } = req.body;

    const vehicule = await prisma.vehicule.findFirst({
      where: { id: parseInt(vehiculeId), proprietaireId: req.user.id }
    });
    if (!vehicule) return res.status(404).json({ message: 'Véhicule non trouvé' });

    // Vérifier disponibilité du créneau
    const existingRdv = await prisma.reservation.findFirst({
      where: {
        dateRdv: new Date(dateRdv),
        heureRdv,
        statut: { in: ['EN_ATTENTE', 'CONFIRMEE', 'EN_COURS'] }
      }
    });
    if (existingRdv) return res.status(409).json({ message: 'Ce créneau est déjà réservé' });

    const reservation = await prisma.reservation.create({
      data: {
        vehiculeId: parseInt(vehiculeId),
        clientId: req.user.id,
        dateRdv: new Date(dateRdv),
        heureRdv,
        notes
      },
      include: { vehicule: true }
    });

    // Envoi email de confirmation
    await sendConfirmationEmail(req.user, reservation, vehicule);

    res.status(201).json({ message: 'Réservation créée avec succès', reservation });
  } catch (error) {
    console.error('Create reservation error:', error);
    res.status(500).json({ message: 'Erreur création réservation' });
  }
};

// PUT /api/reservations/:id/statut — admin/technicien
const updateStatut = async (req, res) => {
  try {
    const { statut } = req.body;
    const reservation = await prisma.reservation.update({
      where: { id: parseInt(req.params.id) },
      data: { statut },
      include: { client: true, vehicule: true }
    });
    res.json({ message: 'Statut mis à jour', reservation });
  } catch (error) {
    res.status(500).json({ message: 'Erreur mise à jour statut' });
  }
};

// DELETE /api/reservations/:id — client annule
const cancelReservation = async (req, res) => {
  try {
    const reservation = await prisma.reservation.findFirst({
      where: { id: parseInt(req.params.id), clientId: req.user.id }
    });
    if (!reservation) return res.status(404).json({ message: 'Réservation non trouvée' });
    if (['TERMINEE', 'EN_COURS'].includes(reservation.statut)) {
      return res.status(400).json({ message: 'Impossible d\'annuler cette réservation' });
    }

    await prisma.reservation.update({
      where: { id: parseInt(req.params.id) },
      data: { statut: 'ANNULEE' }
    });
    res.json({ message: 'Réservation annulée' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur annulation réservation' });
  }
};

module.exports = { getMyReservations, getTodayReservations, createReservation, updateStatut, cancelReservation };
