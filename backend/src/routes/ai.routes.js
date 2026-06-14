const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');

// POST /api/ai/chat — proxy vers Claude API
router.post('/chat', authenticate, async (req, res) => {
  try {
    const { messages, systemPrompt } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ message: 'messages[] requis' });
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY || '',
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 800,
        system: systemPrompt || 'Tu es un assistant utile pour DEKRA Contrôle Technique El Jadida. Réponds en Darija + Français.',
        messages: messages.map(m => ({ role: m.role, content: m.content })),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('[AI] API error:', data);
      return res.status(200).json({
        reply: buildFallbackReply(messages[messages.length - 1]?.content || '', req.body.stats)
      });
    }

    const reply = data.content?.[0]?.text || 'Smahli, ma9drtch njawb. Jarrab merra okhra.';
    res.json({ reply });
  } catch (err) {
    console.error('[AI] Error:', err.message);
    // Fallback intelligent si pas de clé API
    const lastMsg = req.body.messages?.[req.body.messages.length - 1]?.content || '';
    res.json({ reply: buildFallbackReply(lastMsg, req.body.stats) });
  }
});

// Fallback intelligent sans clé API
function buildFallbackReply(question, stats) {
  const q = question.toLowerCase();
  const clients = stats?.clients ?? '?';
  const techs = stats?.techs ?? '?';
  const reservs = stats?.reservs ?? '?';
  const vehicules = stats?.vehicules ?? '?';

  if (q.includes('stat') || q.includes('chiffr') || q.includes('données') || q.includes('nombr')) {
    return `📊 **Statistiques actuelles du système:**\n\n👤 Clients inscrits: **${clients}**\n🔧 Techniciens: **${techs}**\n📅 Réservations totales: **${reservs}**\n🚗 Véhicules enregistrés: **${vehicules}**`;
  }
  if (q.includes('architec') || q.includes('stack') || q.includes('techno')) {
    return `🏗️ **Architecture du projet:**\n\n**Frontend:** React 18 + Vite + TailwindCSS\n**Backend:** Node.js + Express + Prisma ORM\n**Base de données:** MySQL 8\n**Auth:** JWT + bcrypt\n**Déploiement:** Docker Compose (5 services)\n**Rôles:** CLIENT, TECHNICIEN, ADMIN`;
  }
  if (q.includes('pfe') || q.includes('présent') || q.includes('soutenance') || q.includes('jury') || q.includes('exposé')) {
    return `🎓 **Guide présentation PFE:**\n\n1. **Introduction** — Contexte DEKRA + problématique\n2. **Analyse des besoins** — 3 acteurs: Client, Technicien, Admin\n3. **Architecture technique** — Stack complet\n4. **Démo live** — Login → Réservation → Contrôle → Résultat\n5. **Sécurité** — JWT, bcrypt, middleware, Docker\n6. **Perspectives** — Notifications email, app mobile\n\n💡 Tip: Montre la démo en live — ça impressionne le jury !`;
  }
  if (q.includes('sécur') || q.includes('jwt') || q.includes('bcrypt') || q.includes('auth')) {
    return `🔒 **Sécurité du projet:**\n\n• **JWT** — Tokens d'authentification signés (expiration 24h)\n• **bcrypt** — Hash des mots de passe (saltRounds: 10)\n• **Middleware** — Vérification rôle sur chaque route protégée\n• **CORS** — Origines autorisées uniquement\n• **Docker** — Isolation complète des services\n• **Prisma** — Protection contre les injections SQL`;
  }
  if (q.includes('docker') || q.includes('deploy') || q.includes('service')) {
    return `🐳 **Déploiement Docker:**\n\n5 services dans docker-compose:\n1. **mysql** — Base de données\n2. **backend** — API Node.js (port 5000)\n3. **frontend** — React/Nginx (port 3000)\n4. **migrate** — Prisma migrations auto\n5. **prisma-studio** — Admin BDD (port 5555)\n\nCommandes:\n\`\`\`\ndocker-compose up --build\ndocker-compose down -v\n\`\`\``;
  }
  if (q.includes('rôle') || q.includes('role') || q.includes('client') || q.includes('techni') || q.includes('admin')) {
    return `👥 **Les 3 rôles du système:**\n\n**👤 CLIENT** — S'inscrit → Ajoute véhicule → Réserve RDV → Suit son historique\n\n**🔧 TECHNICIEN** — Voit le planning du jour → Effectue l'inspection → Saisit le résultat (FAVORABLE/CONTRE-VISITE/DÉFAVORABLE)\n\n**👑 ADMIN** — Gère comptes + réservations → Consulte statistiques → Supervise tout le système`;
  }
  if (q.includes('reserv') || q.includes('rdv') || q.includes('rendez')) {
    return `📅 **Processus de réservation:**\n\n1. Client se connecte → Dashboard\n2. Ajoute son véhicule (si 1ère fois)\n3. Clique "Nouvelle réservation"\n4. Choisit date + heure disponible\n5. RDV créé → statut **EN_ATTENTE**\n6. Le jour J, technicien effectue l'inspection\n7. Résultat saisi → statut **TERMINÉE**\n\n⏰ Auto-annulation si RDV dépassé de +30 min`;
  }
  if (q.includes('vehic') || q.includes('voiture') || q.includes('immatric')) {
    return `🚗 **Gestion des véhicules:**\n\nChaque client peut enregistrer ses véhicules:\n• **Immatriculation** — identifiant unique (ex: 12345-A-1)\n• **Marque** — Renault, Dacia, Toyota...\n• **Modèle** — Clio, Logan, Yaris...\n• **Année** — de fabrication\n\nUn véhicule peut avoir plusieurs historiques de contrôle.`;
  }

  return `Salam! 👋 Nqder njawbek 3la:\n\n→ \`statistiques\` — Données actuelles\n→ \`architecture\` — Stack technique\n→ \`présentation\` — Guide PFE complet\n→ \`sécurité\` — JWT, bcrypt, Docker\n→ \`rôles\` — Client, Technicien, Admin\n→ \`réservations\` — Processus complet\n→ \`véhicules\` — Gestion et saisie\n\nKteb ay kelma o njawbek! 😊`;
}

module.exports = router;
