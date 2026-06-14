import { useState, useEffect, useRef } from 'react';
import Navbar from '../components/Navbar';
import api from '../api/axios';

// ── AI Assistant Panel — Backend Proxy ──────────────────────────────────────
function AIAssistantPanel({ stats, users, reservations }) {
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: "Salam! 👋 Ana l-assistant intelligent dyal **DEKRA Contrôle Technique — El Jadida**.\n\nNqder njawbek 3la ay haja:\n• **Architecture** o technologie dyal projet\n• **Statistiques** o analyse dyal données\n• **Présentation PFE** — guide complet\n• **Sécurité** — JWT, bcrypt, Docker\n• **Réservations, véhicules, rôles**...\n• Aw ay so2al akhor! 😊\n\nKteb swalek hna!"
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const buildSystemPrompt = () => {
    const clients = stats?.totaux?.clients ?? 0;
    const techs = stats?.totaux?.techniciens ?? 0;
    const reservs = stats?.totaux?.reservations ?? 0;
    const vehicules = stats?.totaux?.vehicules ?? 0;
    const favorable = stats?.controlesParResultat?.find(c => c.resultat === 'FAVORABLE')?._count?.resultat ?? 0;
    const total_c = stats?.controlesParResultat?.reduce((a,c) => a + c._count.resultat, 0) ?? 0;
    const taux = total_c > 0 ? Math.round((favorable / total_c) * 100) : 0;
    return `Tu es l'assistant IA officiel de DEKRA Contrôle Technique - Centre El Jadida (Maroc).
Tu réponds en mélange naturel de Darija marocaine et français, comme un vrai marocain cultivé.
Tu aides avec: architecture technique, PFE, sécurité, Docker, base de données, rôles, réservations, véhicules, contrôle technique automobile.

Données réelles du système:
- Clients inscrits: ${clients}
- Techniciens: ${techs}
- Réservations totales: ${reservs}
- Véhicules enregistrés: ${vehicules}
- Taux de réussite contrôles: ${taux}% (${favorable}/${total_c})

Stack: React 18+Vite+Tailwind / Node.js+Express+Prisma / MySQL 8 / JWT+bcrypt / Docker Compose (5 services)
Rôles: CLIENT, TECHNICIEN, ADMIN

Sois concis, professionnel et utile. Utilise des emojis avec modération.`;
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    const newMessages = [...messages, { role: 'user', content: text }];
    setMessages(newMessages);
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const stats_payload = {
        clients: stats?.totaux?.clients ?? 0,
        techs: stats?.totaux?.techniciens ?? 0,
        reservs: stats?.totaux?.reservations ?? 0,
        vehicules: stats?.totaux?.vehicules ?? 0,
      };
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
          systemPrompt: buildSystemPrompt(),
          stats: stats_payload,
        }),
      });
      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply || 'Smahli, ma9drtch njawb.' }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Mochkil f connexion. Vérifiez votre connexion internet.' }]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = [
    "Analyse les statistiques",
    "Architecture du projet",
    "Guide présentation PFE",
    "Les 3 rôles du système",
  ];

  const fmt = (text) => text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/`(.*?)`/g, '<code class="bg-slate-100 dark:bg-slate-700 text-dekra-green px-1 rounded text-xs font-mono">$1</code>')
    .replace(/\n/g, '<br/>');

  return (
    <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/60 dark:border-slate-700 shadow-xl overflow-hidden flex flex-col" style={{ height: '540px' }}>
      <div className="bg-gradient-to-r from-dekra-green to-dekra-green-dark px-6 py-4 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-lg">🤖</div>
        <div>
          <div className="text-white font-bold text-sm">Assistant Intelligent — DEKRA</div>
          <div className="text-green-200 text-xs">Darija + Français • Données en temps réel</div>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-emerald-200 text-xs font-medium">En ligne</span>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/40 dark:bg-slate-900/20">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[82%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
              m.role === 'user'
                ? 'bg-dekra-green text-white rounded-br-md'
                : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-sm rounded-bl-md'
            }`} dangerouslySetInnerHTML={{ __html: fmt(m.content) }} />
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-3 rounded-2xl rounded-bl-md shadow-sm flex gap-1.5 items-center">
              <span className="w-2 h-2 bg-dekra-green rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
              <span className="w-2 h-2 bg-dekra-green rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
              <span className="w-2 h-2 bg-dekra-green rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      {messages.length === 1 && (
        <div className="px-4 pb-2 flex flex-wrap gap-2">
          {suggestions.map((s, i) => (
            <button key={i} onClick={() => setInput(s)}
              className="text-xs bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 text-dekra-green dark:text-green-300 px-3 py-1.5 rounded-full hover:bg-green-100 transition-colors font-medium cursor-pointer">
              {s}
            </button>
          ))}
        </div>
      )}
      <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMessage()}
          placeholder="Kteb swalek hna..."
          className="flex-1 text-sm border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-dekra-green/20 focus:border-dekra-green bg-white dark:bg-slate-900 text-slate-800 dark:text-white placeholder-slate-400"
          disabled={loading}
        />
        <button onClick={sendMessage} disabled={loading || !input.trim()}
          className="bg-dekra-green text-white px-4 py-2.5 rounded-xl hover:bg-dekra-green-dark transition-colors disabled:opacity-40 cursor-pointer font-bold text-sm">
          ↑
        </button>
      </div>
    </div>
  );
}
// ── Main Dashboard ─────────────────────────────────────────────────────────────
export default function DashboardAdmin() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [newUser, setNewUser] = useState({ nom: '', prenom: '', email: '', password: '', telephone: '', role: 'TECHNICIEN' });
  const [userError, setUserError] = useState('');
  // New features state
  const [selectedClient, setSelectedClient] = useState(null);
  const [notes, setNotes] = useState(() => localStorage.getItem('dekra_admin_notes') || '');
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const loadData = () => {
    Promise.all([
      api.get('/admin/stats'),
      api.get('/admin/users'),
      api.get('/admin/reservations'),
    ]).then(([statsRes, usersRes, resRes]) => {
      setStats(statsRes.data);
      setUsers(usersRes.data.users);
      setReservations(resRes.data.reservations);
      setLastRefresh(new Date());
    }).finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
    // ⏱️ Auto-refresh toutes les 30 secondes
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setUserError('');
    try {
      const res = await api.post('/admin/users', newUser);
      setUsers(prev => [res.data.user, ...prev]);
      setNewUser({ nom: '', prenom: '', email: '', password: '', telephone: '', role: 'TECHNICIEN' });
    } catch (err) {
      setUserError(err.response?.data?.message || 'Erreur création');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!confirm('Supprimer cet utilisateur ?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur suppression');
    }
  };

  const statutColor = (s) => ({
    TERMINEE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    EN_ATTENTE: 'bg-amber-50 text-amber-700 border-amber-200',
    CONFIRMEE: 'bg-blue-50 text-blue-700 border-blue-200',
    EN_COURS: 'bg-purple-50 text-purple-700 border-purple-200',
    ANNULEE: 'bg-rose-50 text-rose-700 border-rose-200',
  }[s] || 'bg-slate-50 text-slate-600 border-slate-200');

  // 📊 Graphique mensuel — réservations par mois
  const getMonthlyData = () => {
    const months = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'];
    const counts = Array(12).fill(0);
    reservations.forEach(r => {
      const m = new Date(r.dateRdv).getMonth();
      counts[m]++;
    });
    return months.map((label, i) => ({ label, count: counts[i] }));
  };

  // 🔔 Alertes — CT qui expirent dans 30 jours
  const getAlerts = () => {
    const now = new Date();
    const in30 = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    return reservations.filter(r => {
      if (!r.controle?.prochainControle) return false;
      const next = new Date(r.controle.prochainControle);
      return next >= now && next <= in30;
    });
  };

  // 📱 Fiche client — historique complet
  const getClientHistory = (clientId) => reservations.filter(r => r.clientId === clientId);

  // 🏆 Top véhicules — les plus inspectés
  const getTopVehicules = () => {
    const map = {};
    reservations.filter(r => r.statut === 'TERMINEE').forEach(r => {
      const key = r.vehicule?.immatriculation;
      if (!key) return;
      if (!map[key]) map[key] = { vehicule: r.vehicule, client: r.client, count: 0 };
      map[key].count++;
    });
    return Object.values(map).sort((a, b) => b.count - a.count).slice(0, 5);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-900">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-10">

        {/* Header */}
        <div className="mb-8 border-b border-slate-200/60 pb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white">
              Espace <span className="gradient-text-navy font-black">Administration</span> 👑
            </h1>
            <p className="text-slate-500 font-medium mt-1">Statistiques globales, gestion des comptes et rapports d'activité</p>
          </div>
          <div className="bg-blue-50 text-blue-700 border border-blue-100 rounded-xl px-4 py-2 text-xs font-extrabold uppercase tracking-wider w-max shadow-sm">
            Super Admin Actif
          </div>
        </div>

        {/* Alert banner — CT expirant bientôt */}
        {!loading && getAlerts().length > 0 && (
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl px-5 py-3 flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('alertes')}>
            <span className="text-xl animate-pulse">🔔</span>
            <div className="flex-1">
              <span className="font-bold text-amber-800 text-sm">{getAlerts().length} véhicule(s) dont le contrôle expire dans moins de 30 jours</span>
              <span className="text-amber-600 text-xs ml-2">→ Voir les alertes</span>
            </div>
            <span className="bg-amber-500 text-white text-xs font-black px-2.5 py-1 rounded-full">{getAlerts().length}</span>
          </div>
        )}

        {/* Auto-refresh indicator */}
        <div className="flex items-center justify-end gap-2 mb-3 text-xs text-slate-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block"></span>
          Mis à jour: {lastRefresh.toLocaleTimeString('fr-FR')}
          <button onClick={loadData} className="ml-1 hover:text-slate-600 cursor-pointer transition-colors">↻</button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-slate-200/60">
          {[
            ['dashboard', '📊 Dashboard'],
            ['ai', '🤖 Assistant AI'],
            ['users', '👥 Utilisateurs'],
            ['reservations', '📅 Réservations'],
            ['contre_visites', '⚠️ Contre-Visites'],
            ['alertes', '🔔 Alertes'],
            ['analytiques', '📈 Analytiques'],
            ['notes', '📋 Notes'],
          ].map(([tab, label]) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 text-sm font-bold border-b-4 transition-all duration-200 cursor-pointer relative ${
                activeTab === tab
                  ? 'border-dekra-navy text-dekra-navy bg-white/50 rounded-t-2xl'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}>
              {label}
              {tab === 'contre_visites' && (() => {
                const cvCount = reservations.filter(r => r.controle?.resultat === 'CONTRE_VISITE').length;
                return cvCount > 0 ? <span className="absolute -top-1 -right-1 bg-amber-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-black">{cvCount}</span> : null;
              })()}
              {tab === 'alertes' && getAlerts().length > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-black">{getAlerts().length}</span>
              )}
            </button>
          ))}
        </div>

        {/* Client Modal */}
        {selectedClient && (() => {
          const history = getClientHistory(selectedClient.id);
          const clientUser = users.find(u => u.id === selectedClient.id);
          return (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSelectedClient(null)}>
              <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="bg-gradient-to-r from-dekra-green to-dekra-green-dark px-6 py-5 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-white font-black text-lg">
                    {selectedClient.prenom?.[0]}{selectedClient.nom?.[0]}
                  </div>
                  <div>
                    <div className="text-white font-bold text-lg">{selectedClient.prenom} {selectedClient.nom}</div>
                    <div className="text-green-200 text-sm">{selectedClient.email} • {selectedClient.telephone || 'Pas de téléphone'}</div>
                  </div>
                  <button onClick={() => setSelectedClient(null)} className="ml-auto bg-white/20 text-white border-none rounded-xl px-3 py-2 cursor-pointer font-bold">✕</button>
                </div>
                <div className="p-6 overflow-y-auto flex-1">
                  <div className="grid grid-cols-3 gap-3 mb-5">
                    <div className="bg-slate-50 rounded-xl p-3 text-center">
                      <div className="text-xl font-black text-dekra-green">{history.length}</div>
                      <div className="text-xs text-slate-500">Réservations</div>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3 text-center">
                      <div className="text-xl font-black text-emerald-600">{history.filter(r => r.statut === 'TERMINEE').length}</div>
                      <div className="text-xs text-slate-500">Terminées</div>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3 text-center">
                      <div className="text-xl font-black text-amber-600">{history.filter(r => r.controle?.resultat === 'CONTRE_VISITE').length}</div>
                      <div className="text-xs text-slate-500">Contre-visites</div>
                    </div>
                  </div>
                  <h3 className="font-bold text-slate-700 mb-3 text-sm uppercase tracking-wider">Historique complet</h3>
                  <div className="space-y-2">
                    {history.length === 0 ? (
                      <p className="text-slate-400 text-sm italic">Aucune réservation</p>
                    ) : history.map(r => (
                      <div key={r.id} className="flex items-center gap-3 bg-slate-50 rounded-xl p-3">
                        <div className="text-xs text-slate-500 w-20 flex-shrink-0">{new Date(r.dateRdv).toLocaleDateString('fr-FR')}</div>
                        <div className="flex-1">
                          <span className="text-sm font-semibold text-slate-700">{r.vehicule?.marque} {r.vehicule?.modele}</span>
                          <span className="ml-2 font-mono text-xs bg-slate-200 px-1.5 py-0.5 rounded">{r.vehicule?.immatriculation}</span>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full font-bold border ${statutColor(r.statut)}`}>{r.statut}</span>
                        {r.controle && (
                          <span className={`text-xs px-2 py-1 rounded-full font-bold border ${
                            r.controle.resultat === 'FAVORABLE' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            r.controle.resultat === 'DEFAVORABLE' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                            'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>{r.controle.resultat}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-200 mx-auto mb-4"></div>
            <p className="text-slate-500">Chargement...</p>
          </div>
        ) : (
          <>
            {/* ── Dashboard Tab ── */}
            {activeTab === 'dashboard' && stats && (
              <div className="space-y-8">
                {/* KPI Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                  {[
                    { label: 'Clients', value: stats.totaux.clients, icon: '👤', color: 'from-blue-500/10 to-blue-500/5 text-blue-700 border-blue-100' },
                    { label: 'Techniciens', value: stats.totaux.techniciens, icon: '🔧', color: 'from-emerald-500/10 to-emerald-500/5 text-emerald-700 border-emerald-100' },
                    { label: 'Réservations', value: stats.totaux.reservations, icon: '📅', color: 'from-purple-500/10 to-purple-500/5 text-purple-700 border-purple-100' },
                    { label: 'Véhicules', value: stats.totaux.vehicules, icon: '🚗', color: 'from-orange-500/10 to-orange-500/5 text-orange-700 border-orange-100' },
                  ].map(s => (
                    <div key={s.label} className={`bg-gradient-to-br ${s.color} border rounded-2xl p-5 shadow-xl hover-lift flex items-center justify-between`}>
                      <div>
                        <div className="text-xs font-bold uppercase tracking-wider opacity-80">{s.label}</div>
                        <div className="text-3xl font-extrabold mt-1">{s.value}</div>
                      </div>
                      <div className="text-3xl bg-white/60 p-2.5 rounded-xl border border-white shadow-sm">{s.icon}</div>
                    </div>
                  ))}
                </div>

                {/* Charts Row */}
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Donut chart — résultats contrôles */}
                  <div className="bg-white rounded-3xl border border-slate-200/60 shadow-xl p-6">
                    <h2 className="font-bold text-lg text-slate-800 mb-5">🎯 Résultats des contrôles</h2>
                    {stats.controlesParResultat.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-40 text-slate-300">
                        <span className="text-4xl mb-2">📊</span>
                        <p className="text-sm">Aucun contrôle effectué</p>
                      </div>
                    ) : (() => {
                      const total = stats.controlesParResultat.reduce((a,c) => a + c._count.resultat, 0);
                      const colors = { FAVORABLE: '#10b981', DEFAVORABLE: '#ef4444', CONTRE_VISITE: '#f59e0b' };
                      const labels = { FAVORABLE: 'Favorable', DEFAVORABLE: 'Défavorable', CONTRE_VISITE: 'Contre-visite' };
                      let cumAngle = -90;
                      const slices = stats.controlesParResultat.map(c => {
                        const pct = c._count.resultat / total;
                        const angle = pct * 360;
                        const start = cumAngle;
                        cumAngle += angle;
                        return { ...c, pct, angle, start, color: colors[c.resultat] || '#94a3b8', label: labels[c.resultat] || c.resultat };
                      });
                      const toXY = (deg, r) => ({
                        x: 80 + r * Math.cos(deg * Math.PI / 180),
                        y: 80 + r * Math.sin(deg * Math.PI / 180),
                      });
                      return (
                        <div className="flex items-center gap-6">
                          <svg width="160" height="160" viewBox="0 0 160 160">
                            {slices.map((s, i) => {
                              if (s.angle >= 359.9) return <circle key={i} cx="80" cy="80" r="55" fill={s.color} />;
                              const p1 = toXY(s.start, 55); const p2 = toXY(s.start + s.angle, 55);
                              const large = s.angle > 180 ? 1 : 0;
                              return <path key={i} d={`M80,80 L${p1.x},${p1.y} A55,55 0 ${large},1 ${p2.x},${p2.y} Z`} fill={s.color} opacity="0.9"/>;
                            })}
                            <circle cx="80" cy="80" r="32" fill="white"/>
                            <text x="80" y="76" textAnchor="middle" fontSize="18" fontWeight="800" fill="#1e293b">{total}</text>
                            <text x="80" y="92" textAnchor="middle" fontSize="9" fill="#94a3b8">contrôles</text>
                          </svg>
                          <div className="flex flex-col gap-2 flex-1">
                            {slices.map((s,i) => (
                              <div key={i} className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <span className="w-3 h-3 rounded-full flex-shrink-0" style={{background: s.color}}></span>
                                  <span className="text-xs font-semibold text-slate-600">{s.label}</span>
                                </div>
                                <span className="text-sm font-extrabold text-slate-800">{s._count.resultat} <span className="text-xs text-slate-400">({Math.round(s.pct*100)}%)</span></span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Bar chart — statuts réservations */}
                  <div className="bg-white rounded-3xl border border-slate-200/60 shadow-xl p-6">
                    <h2 className="font-bold text-lg text-slate-800 mb-5">📋 Statuts des réservations</h2>
                    {(() => {
                      const colors2 = { TERMINEE: '#10b981', EN_ATTENTE: '#f59e0b', CONFIRMEE: '#3b82f6', EN_COURS: '#a855f7', ANNULEE: '#ef4444' };
                      const maxVal = Math.max(...stats.reservationsParStatut.map(r => r._count.statut), 1);
                      return (
                        <div className="space-y-3">
                          {stats.reservationsParStatut.map(r => (
                            <div key={r.statut}>
                              <div className="flex justify-between text-xs mb-1">
                                <span className="font-bold text-slate-600">{r.statut.replace('_',' ')}</span>
                                <span className="font-extrabold text-slate-800">{r._count.statut}</span>
                              </div>
                              <div className="h-5 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full rounded-full transition-all duration-700"
                                  style={{width: `${(r._count.statut/maxVal)*100}%`, background: colors2[r.statut] || '#94a3b8'}}/>
                              </div>
                            </div>
                          ))}
                          {stats.reservationsParStatut.length === 0 && <p className="text-slate-400 text-sm">Aucune réservation</p>}
                        </div>
                      );
                    })()}
                  </div>
                </div>

                {/* Recent reservations + Export PDF */}
                <div className="bg-white rounded-3xl border border-slate-200/60 shadow-xl p-6">
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="font-bold text-lg text-slate-800">⏱️ Dernières réservations</h2>
                    <button onClick={() => {
                      const printW = window.open('', '_blank');
                      const rows = reservations.slice(0,20).map(r => `
                        <tr>
                          <td>${r.client?.prenom || ''} ${r.client?.nom || ''}</td>
                          <td>${r.client?.email || ''}</td>
                          <td>${r.vehicule?.marque || ''} ${r.vehicule?.modele || ''}</td>
                          <td style="font-family:monospace">${r.vehicule?.immatriculation || ''}</td>
                          <td>${new Date(r.dateRdv).toLocaleDateString('fr-FR')}</td>
                          <td>${r.heureRdv}</td>
                          <td><strong>${r.statut}</strong></td>
                          <td>${r.controle?.resultat || '—'}</td>
                        </tr>`).join('');
                      const taux = (() => {
                        const total = stats.controlesParResultat.reduce((a,c)=>a+c._count.resultat,0);
                        const fav = stats.controlesParResultat.find(c=>c.resultat==='FAVORABLE')?._count?.resultat || 0;
                        return total > 0 ? Math.round(fav/total*100) : 0;
                      })();
                      printW.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8">
                        <title>Rapport DEKRA — ${new Date().toLocaleDateString('fr-FR')}</title>
                        <style>
                          body{font-family:Arial,sans-serif;padding:30px;color:#1e293b}
                          .header{background:#006B3F;color:white;padding:20px;border-radius:8px;margin-bottom:24px;text-align:center}
                          .header h1{margin:0;font-size:22px} .header p{margin:4px 0 0;opacity:0.8;font-size:13px}
                          .kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:24px}
                          .kpi{border:1px solid #e2e8f0;border-radius:8px;padding:14px;text-align:center}
                          .kpi strong{display:block;font-size:28px;color:#006B3F}.kpi span{font-size:11px;color:#64748b;text-transform:uppercase}
                          table{width:100%;border-collapse:collapse;font-size:12px}
                          th{background:#f1f5f9;padding:8px 10px;text-align:left;font-weight:700;text-transform:uppercase;font-size:10px;color:#64748b}
                          td{padding:8px 10px;border-bottom:1px solid #f1f5f9}
                          tr:nth-child(even){background:#fafafa}
                          .footer{margin-top:20px;font-size:11px;color:#94a3b8;text-align:center}
                          @media print{button{display:none}}
                        </style></head><body>
                        <div class="header">
                          <h1>🏢 DEKRA Contrôle Technique — Centre El Jadida</h1>
                          <p>Rapport d'activité — Généré le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}</p>
                        </div>
                        <div class="kpis">
                          <div class="kpi"><strong>${stats.totaux.clients}</strong><span>Clients</span></div>
                          <div class="kpi"><strong>${stats.totaux.reservations}</strong><span>Réservations</span></div>
                          <div class="kpi"><strong>${stats.totaux.vehicules}</strong><span>Véhicules</span></div>
                          <div class="kpi"><strong>${taux}%</strong><span>Taux favorable</span></div>
                        </div>
                        <h3 style="margin-bottom:12px;color:#006B3F">📅 Liste des réservations</h3>
                        <table><thead><tr>
                          <th>Client</th><th>Email</th><th>Véhicule</th><th>Immatriculation</th>
                          <th>Date RDV</th><th>Heure</th><th>Statut</th><th>Résultat CT</th>
                        </tr></thead><tbody>${rows}</tbody></table>
                        <div class="footer">DEKRA Contrôle Technique El Jadida — Rapport confidentiel — ${new Date().getFullYear()}</div>
                        <br><button onclick="window.print()" style="background:#006B3F;color:white;padding:10px 20px;border:none;border-radius:6px;cursor:pointer;font-size:14px">🖨️ Imprimer / Sauvegarder PDF</button>
                      </body></html>`);
                      printW.document.close();
                    }} className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 text-xs px-4 py-2 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-2">
                      📄 Exporter PDF
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-slate-400 text-xs font-bold uppercase tracking-wider border-b border-slate-100">
                          <th className="pb-3">Client</th>
                          <th className="pb-3">Véhicule</th>
                          <th className="pb-3">Date RDV</th>
                          <th className="pb-3">Statut</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {stats.reservationsRecentes.map(r => (
                          <tr key={r.id} className="hover:bg-slate-50/40">
                            <td className="py-3 font-bold text-slate-800">
                              <button onClick={() => setSelectedClient(r.client)} className="font-bold text-dekra-green hover:underline cursor-pointer bg-transparent border-none text-sm text-left">{r.client?.prenom} {r.client?.nom}</button>
                            </td>
                            <td className="py-3 text-sm">{r.vehicule?.marque} <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">{r.vehicule?.immatriculation}</span></td>
                            <td className="py-3 text-sm text-slate-600">{new Date(r.dateRdv).toLocaleDateString('fr-FR')}</td>
                            <td className="py-3"><span className={`text-xs px-2.5 py-1 rounded-full font-bold border ${statutColor(r.statut)}`}>{r.statut}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ── AI Tab ── */}
            {activeTab === 'ai' && (
              <div className="max-w-3xl mx-auto">
                <AIAssistantPanel stats={stats} users={users} reservations={reservations} />
              </div>
            )}

            {/* ── Users Tab ── */}
            {activeTab === 'users' && (
              <div className="space-y-8">
                <div className="bg-white rounded-3xl border border-slate-200/60 shadow-xl p-6">
                  <h2 className="font-bold text-lg text-slate-800 mb-6">➕ Créer un compte utilisateur</h2>
                  {userError && <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl mb-5 text-sm">⚠️ {userError}</div>}
                  <form onSubmit={handleCreateUser} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {[['Nom','nom','text','Nom'],['Prénom','prenom','text','Prénom'],['Email','email','email','email@dekra.ma'],
                        ['Téléphone','telephone','text','0661234567'],['Mot de passe','password','password','••••••••']].map(([label,key,type,ph]) => (
                        <div key={key}>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{label}</label>
                          <input type={type} className="input-field-premium" placeholder={ph}
                            value={newUser[key]} onChange={e => setNewUser({...newUser, [key]: e.target.value})}
                            required={key !== 'telephone'} />
                        </div>
                      ))}
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Rôle</label>
                        <select className="input-field-premium bg-white" value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})}>
                          <option value="TECHNICIEN">⚙️ Technicien</option>
                          <option value="ADMIN">👑 Admin</option>
                        </select>
                      </div>
                    </div>
                    <button type="submit" className="btn-primary">➕ Enregistrer</button>
                  </form>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/60 shadow-xl p-6">
                  <h2 className="font-bold text-lg text-slate-800 mb-6">👥 Tous les utilisateurs ({users.length})</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-slate-400 text-xs font-bold uppercase border-b border-slate-100">
                          <th className="pb-3">Identité</th><th className="pb-3">Email</th>
                          <th className="pb-3">Rôle</th><th className="pb-3 text-center">Véhicules</th>
                          <th className="pb-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {users.map(u => (
                          <tr key={u.id} className="hover:bg-slate-50/40">
                            <td className="py-3.5 font-bold text-slate-800">{u.prenom} {u.nom}</td>
                            <td className="py-3.5 text-slate-500 text-sm">{u.email}</td>
                            <td className="py-3.5">
                              <span className={`text-xs px-2.5 py-1 rounded-full font-bold border ${
                                u.role === 'ADMIN' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                                u.role === 'TECHNICIEN' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                'bg-blue-50 text-blue-700 border-blue-200'
                              }`}>{u.role}</span>
                            </td>
                            <td className="py-3.5 text-center font-bold text-slate-600">{u._count?.vehicules ?? 0}</td>
                            <td className="py-3.5 text-right">
                              <button onClick={() => handleDeleteUser(u.id)}
                                className="bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 text-xs px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer">
                                Supprimer
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ── Reservations Tab ── */}
            {activeTab === 'reservations' && (
              <div className="bg-white rounded-3xl border border-slate-200/60 shadow-xl p-6">
                <h2 className="font-bold text-lg text-slate-800 mb-6">📅 Toutes les réservations ({reservations.length})</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-slate-400 text-xs font-bold uppercase border-b border-slate-100">
                        <th className="pb-3">Client</th><th className="pb-3">Véhicule</th>
                        <th className="pb-3">Date RDV</th><th className="pb-3">Heure</th>
                        <th className="pb-3">Statut</th><th className="pb-3">Contrôle</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {reservations.map(r => (
                        <tr key={r.id} className="hover:bg-slate-50/40 text-sm">
                          <td className="py-3.5">
                            <div className="font-bold text-slate-800">{r.client?.prenom} {r.client?.nom}</div>
                            <div className="text-slate-400 text-xs">{r.client?.email}</div>
                          </td>
                          <td className="py-3.5">
                            <div className="font-semibold">{r.vehicule?.marque} {r.vehicule?.modele}</div>
                            <div className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded w-max mt-0.5">{r.vehicule?.immatriculation}</div>
                          </td>
                          <td className="py-3.5 text-slate-600">{new Date(r.dateRdv).toLocaleDateString('fr-FR')}</td>
                          <td className="py-3.5 text-slate-600 font-mono">{r.heureRdv}</td>
                          <td className="py-3.5"><span className={`text-xs px-2.5 py-1 rounded-full font-bold border ${statutColor(r.statut)}`}>{r.statut}</span></td>
                          <td className="py-3.5">
                            {r.controle ? (
                              <span className={`text-xs px-2.5 py-1 rounded-full font-bold border ${
                                r.controle.resultat === 'FAVORABLE' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                r.controle.resultat === 'DEFAVORABLE' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                                'bg-amber-50 text-amber-700 border-amber-200'
                              }`}>{r.controle.resultat}</span>
                            ) : (
                              <span className="text-slate-300 text-xs">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {reservations.length === 0 && <p className="text-center text-slate-400 py-8">Aucune réservation trouvée</p>}
                </div>
              </div>
            )}
            {/* ── Contre-Visites Tab ── */}
            {activeTab === 'contre_visites' && (() => {
              const cvList = reservations.filter(r => r.controle?.resultat === 'CONTRE_VISITE');
              const now = new Date();

              return (
                <div className="space-y-6">
                  {/* Header stats */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
                      <div className="text-xs font-bold uppercase tracking-wider text-amber-600 mb-1">Total CVT</div>
                      <div className="text-3xl font-extrabold text-amber-700">{cvList.length}</div>
                      <div className="text-xs text-amber-500 mt-1">contre-visites enregistrées</div>
                    </div>
                    <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5">
                      <div className="text-xs font-bold uppercase tracking-wider text-rose-600 mb-1">En attente</div>
                      <div className="text-3xl font-extrabold text-rose-700">
                        {cvList.filter(r => {
                          if (!r.controle?.prochainControle) return false;
                          return new Date(r.controle.prochainControle) > now;
                        }).length}
                      </div>
                      <div className="text-xs text-rose-500 mt-1">retour prévu non encore fait</div>
                    </div>
                    <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5">
                      <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-1">Délai dépassé</div>
                      <div className="text-3xl font-extrabold text-emerald-700">
                        {cvList.filter(r => {
                          if (!r.controle?.prochainControle) return false;
                          return new Date(r.controle.prochainControle) < now;
                        }).length}
                      </div>
                      <div className="text-xs text-emerald-500 mt-1">date retour dépassée</div>
                    </div>
                  </div>

                  {/* Info banner */}
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 flex items-start gap-3">
                    <span className="text-2xl">⚠️</span>
                    <div>
                      <div className="font-bold text-amber-800 text-sm">Qu'est-ce qu'une contre-visite ?</div>
                      <div className="text-amber-700 text-xs mt-1 leading-relaxed">
                        Un véhicule en <strong>contre-visite</strong> a des défauts mineurs à corriger.
                        Le client doit effectuer les réparations et revenir dans un délai de <strong>2 mois</strong> pour une nouvelle inspection.
                        Si le client ne revient pas dans les délais, son véhicule reste non conforme.
                      </div>
                    </div>
                  </div>

                  {/* CVT List */}
                  <div className="bg-white rounded-3xl border border-slate-200/60 shadow-xl overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                      <h2 className="font-bold text-lg text-slate-800">📋 Liste des contre-visites</h2>
                      <button onClick={() => {
                        const printW = window.open('', '_blank');
                        const rows = cvList.map(r => {
                          const next = r.controle?.prochainControle ? new Date(r.controle.prochainControle).toLocaleDateString('fr-FR') : '—';
                          const isLate = r.controle?.prochainControle && new Date(r.controle.prochainControle) < now;
                          return `<tr style="${isLate ? 'background:#fff1f2' : ''}">
                            <td>${r.client?.prenom} ${r.client?.nom}</td>
                            <td>${r.client?.telephone || '—'}</td>
                            <td>${r.vehicule?.marque} ${r.vehicule?.modele}</td>
                            <td style="font-family:monospace">${r.vehicule?.immatriculation}</td>
                            <td>${new Date(r.dateRdv).toLocaleDateString('fr-FR')}</td>
                            <td>${r.controle?.observations || '—'}</td>
                            <td style="font-weight:bold;color:${isLate ? '#dc2626' : '#d97706'}">${next}${isLate ? ' ⚠️ DÉPASSÉ' : ''}</td>
                          </tr>`;
                        }).join('');
                        printW.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8">
                          <title>Rapport Contre-Visites DEKRA</title>
                          <style>body{font-family:Arial;padding:24px;color:#1e293b}.header{background:#d97706;color:white;padding:16px 20px;border-radius:8px;margin-bottom:20px}table{width:100%;border-collapse:collapse;font-size:12px}th{background:#fef3c7;padding:8px;text-align:left;font-size:10px;text-transform:uppercase;color:#92400e}td{padding:8px;border-bottom:1px solid #fef3c7}.footer{margin-top:16px;font-size:11px;color:#94a3b8;text-align:center}</style>
                          </head><body>
                          <div class="header"><h2 style="margin:0">⚠️ Rapport Contre-Visites — DEKRA El Jadida</h2><p style="margin:4px 0 0;opacity:0.85;font-size:12px">Généré le ${new Date().toLocaleDateString('fr-FR')}</p></div>
                          <table><thead><tr><th>Client</th><th>Téléphone</th><th>Véhicule</th><th>Immatriculation</th><th>Date CT</th><th>Défauts constatés</th><th>Retour prévu</th></tr></thead>
                          <tbody>${rows}</tbody></table>
                          <div class="footer">DEKRA Contrôle Technique El Jadida — ${cvList.length} contre-visite(s)</div>
                          <br><button onclick="window.print()" style="background:#d97706;color:white;padding:10px 20px;border:none;border-radius:6px;cursor:pointer">🖨️ Imprimer PDF</button>
                          </body></html>`);
                        printW.document.close();
                      }} className="bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 text-xs px-4 py-2 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-2">
                        📄 Exporter PDF CVT
                      </button>
                    </div>

                    {cvList.length === 0 ? (
                      <div className="text-center py-16 text-slate-400">
                        <div className="text-5xl mb-4">✅</div>
                        <p className="font-semibold text-slate-500">Aucune contre-visite en cours</p>
                        <p className="text-sm mt-1">Tous les véhicules inspectés sont conformes</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left">
                          <thead>
                            <tr className="text-slate-400 text-xs font-bold uppercase tracking-wider border-b border-slate-100 bg-slate-50/50">
                              <th className="px-6 py-3">Client</th>
                              <th className="px-6 py-3">Véhicule</th>
                              <th className="px-6 py-3">Date CT</th>
                              <th className="px-6 py-3">Défauts</th>
                              <th className="px-6 py-3">Retour prévu</th>
                              <th className="px-6 py-3">Statut</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {cvList.map(r => {
                              const nextDate = r.controle?.prochainControle ? new Date(r.controle.prochainControle) : null;
                              const isLate = nextDate && nextDate < now;
                              const daysLeft = nextDate ? Math.ceil((nextDate - now) / (1000*60*60*24)) : null;

                              return (
                                <tr key={r.id} className={`hover:bg-slate-50/40 transition-colors ${isLate ? 'bg-rose-50/30' : ''}`}>
                                  <td className="px-6 py-4">
                                    <div className="font-bold text-slate-800 text-sm">{r.client?.prenom} {r.client?.nom}</div>
                                    <div className="text-xs text-slate-400 mt-0.5">{r.client?.telephone || r.client?.email}</div>
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="font-semibold text-slate-700 text-sm">{r.vehicule?.marque} {r.vehicule?.modele}</div>
                                    <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded">{r.vehicule?.immatriculation}</span>
                                  </td>
                                  <td className="px-6 py-4 text-sm text-slate-600">
                                    {new Date(r.dateRdv).toLocaleDateString('fr-FR')}
                                  </td>
                                  <td className="px-6 py-4 max-w-[200px]">
                                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                                      {r.controle?.observations || <span className="italic text-slate-400">Non précisé</span>}
                                    </p>
                                  </td>
                                  <td className="px-6 py-4 text-sm">
                                    {nextDate ? nextDate.toLocaleDateString('fr-FR') : <span className="text-slate-300">—</span>}
                                  </td>
                                  <td className="px-6 py-4">
                                    {isLate ? (
                                      <span className="inline-flex items-center gap-1.5 bg-rose-50 text-rose-700 border border-rose-200 text-xs px-3 py-1.5 rounded-full font-bold">
                                        🚨 Dépassé ({Math.abs(daysLeft)}j)
                                      </span>
                                    ) : daysLeft !== null && daysLeft <= 14 ? (
                                      <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 border border-amber-200 text-xs px-3 py-1.5 rounded-full font-bold">
                                        ⚡ Urgent ({daysLeft}j)
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-200 text-xs px-3 py-1.5 rounded-full font-bold">
                                        📅 {daysLeft}j restants
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
            {/* ── Alertes Tab ── */}
            {activeTab === 'alertes' && (() => {
              const alerts = getAlerts();
              const now = new Date();
              return (
                <div className="space-y-4">
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 flex gap-3">
                    <span className="text-2xl">🔔</span>
                    <div>
                      <div className="font-bold text-amber-800">Alertes contrôle technique</div>
                      <div className="text-amber-700 text-sm mt-1">Véhicules dont la date de prochain contrôle expire dans moins de 30 jours. Contactez les clients pour les rappeler.</div>
                    </div>
                  </div>
                  {alerts.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/60 shadow-xl">
                      <div className="text-5xl mb-4">✅</div>
                      <p className="font-semibold text-slate-500">Aucune alerte — tout est à jour</p>
                    </div>
                  ) : (
                    <div className="bg-white rounded-3xl border border-slate-200/60 shadow-xl overflow-hidden">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-amber-50 text-amber-700 text-xs font-bold uppercase tracking-wider border-b border-amber-100">
                            <th className="px-6 py-3">Client</th>
                            <th className="px-6 py-3">Véhicule</th>
                            <th className="px-6 py-3">Dernier CT</th>
                            <th className="px-6 py-3">Prochain CT</th>
                            <th className="px-6 py-3">Urgence</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {alerts.map(r => {
                            const next = new Date(r.controle.prochainControle);
                            const days = Math.ceil((next - now) / (1000*60*60*24));
                            return (
                              <tr key={r.id} className="hover:bg-amber-50/30">
                                <td className="px-6 py-4">
                                  <button onClick={() => setSelectedClient(r.client)} className="font-bold text-dekra-green hover:underline cursor-pointer text-sm text-left bg-transparent border-none">
                                    {r.client?.prenom} {r.client?.nom}
                                  </button>
                                  <div className="text-xs text-slate-400">{r.client?.telephone}</div>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="font-semibold text-sm">{r.vehicule?.marque} {r.vehicule?.modele}</div>
                                  <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded">{r.vehicule?.immatriculation}</span>
                                </td>
                                <td className="px-6 py-4 text-sm text-slate-600">{new Date(r.dateRdv).toLocaleDateString('fr-FR')}</td>
                                <td className="px-6 py-4 text-sm font-semibold">{next.toLocaleDateString('fr-FR')}</td>
                                <td className="px-6 py-4">
                                  <span className={`text-xs px-3 py-1.5 rounded-full font-bold border ${days <= 7 ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                                    {days <= 7 ? '🚨' : '⚠️'} {days}j restants
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* ── Analytiques Tab ── */}
            {activeTab === 'analytiques' && (() => {
              const monthly = getMonthlyData();
              const maxMonth = Math.max(...monthly.map(m => m.count), 1);
              const topVeh = getTopVehicules();
              const totalTerminees = reservations.filter(r => r.statut === 'TERMINEE').length;
              const totalFav = reservations.filter(r => r.controle?.resultat === 'FAVORABLE').length;
              const totalCVT = reservations.filter(r => r.controle?.resultat === 'CONTRE_VISITE').length;
              const totalDef = reservations.filter(r => r.controle?.resultat === 'DEFAVORABLE').length;
              return (
                <div className="space-y-6">
                  {/* Monthly chart */}
                  <div className="bg-white rounded-3xl border border-slate-200/60 shadow-xl p-6">
                    <h2 className="font-bold text-lg text-slate-800 mb-5">📊 Réservations par mois — {new Date().getFullYear()}</h2>
                    <div className="flex items-end gap-2 h-40">
                      {monthly.map((m, i) => (
                        <div key={i} className="flex flex-col items-center gap-1 flex-1">
                          <div className="text-xs font-bold text-slate-600">{m.count > 0 ? m.count : ''}</div>
                          <div className="w-full rounded-t-lg transition-all duration-500"
                            style={{
                              height: `${Math.max((m.count / maxMonth) * 120, m.count > 0 ? 8 : 2)}px`,
                              background: i === new Date().getMonth() ? '#006B3F' : m.count > 0 ? '#4ade80' : '#e2e8f0'
                            }}/>
                          <div className="text-xs text-slate-400">{m.label}</div>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-4 mt-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-[#006B3F] inline-block"></span>Mois actuel</span>
                      <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-[#4ade80] inline-block"></span>Autres mois</span>
                    </div>
                  </div>

                  {/* Résultats détaillés */}
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-3xl border border-slate-200/60 shadow-xl p-6">
                      <h2 className="font-bold text-lg text-slate-800 mb-4">🎯 Taux de réussite</h2>
                      <div className="space-y-3">
                        {[
                          { label: 'Favorable', count: totalFav, color: '#10b981', total: totalTerminees },
                          { label: 'Contre-visite', count: totalCVT, color: '#f59e0b', total: totalTerminees },
                          { label: 'Défavorable', count: totalDef, color: '#ef4444', total: totalTerminees },
                        ].map(item => (
                          <div key={item.label}>
                            <div className="flex justify-between text-sm mb-1">
                              <span className="font-semibold text-slate-600">{item.label}</span>
                              <span className="font-bold">{item.count} ({item.total > 0 ? Math.round(item.count/item.total*100) : 0}%)</span>
                            </div>
                            <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
                              <div className="h-full rounded-full" style={{width: `${item.total > 0 ? (item.count/item.total*100) : 0}%`, background: item.color}}/>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 🏆 Top véhicules */}
                    <div className="bg-white rounded-3xl border border-slate-200/60 shadow-xl p-6">
                      <h2 className="font-bold text-lg text-slate-800 mb-4">🏆 Top véhicules inspectés</h2>
                      {topVeh.length === 0 ? (
                        <p className="text-slate-400 text-sm italic">Aucun contrôle terminé</p>
                      ) : (
                        <div className="space-y-3">
                          {topVeh.map((v, i) => (
                            <div key={i} className="flex items-center gap-3">
                              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black text-white flex-shrink-0 ${
                                i === 0 ? 'bg-amber-400' : i === 1 ? 'bg-slate-400' : 'bg-orange-300'
                              }`}>{i+1}</div>
                              <div className="flex-1">
                                <div className="font-semibold text-sm text-slate-800">{v.vehicule?.marque} {v.vehicule?.modele}</div>
                                <div className="text-xs text-slate-400">{v.vehicule?.immatriculation} • {v.client?.prenom} {v.client?.nom}</div>
                              </div>
                              <span className="bg-dekra-green/10 text-dekra-green text-xs font-black px-2.5 py-1 rounded-full">{v.count}x</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* ── Notes Tab ── */}
            {activeTab === 'notes' && (
              <div className="space-y-4">
                <div className="bg-yellow-50 border border-yellow-200 rounded-2xl px-5 py-4 flex gap-3">
                  <span className="text-2xl">📋</span>
                  <div>
                    <div className="font-bold text-yellow-800">Notes internes — Espace privé admin</div>
                    <div className="text-yellow-700 text-sm mt-1">Ces notes sont sauvegardées localement sur votre navigateur. Utilisez cet espace pour vos mémos, rappels et observations.</div>
                  </div>
                </div>
                <div className="bg-white rounded-3xl border border-slate-200/60 shadow-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-bold text-lg text-slate-800">Mes notes</h2>
                    <div className="flex gap-2">
                      <button onClick={() => { localStorage.setItem('dekra_admin_notes', notes); }} className="bg-dekra-green text-white text-xs px-4 py-2 rounded-xl font-bold cursor-pointer hover:bg-dekra-green-dark transition-colors">
                        💾 Sauvegarder
                      </button>
                      <button onClick={() => { if(confirm('Effacer toutes les notes?')) { setNotes(''); localStorage.removeItem('dekra_admin_notes'); }}} className="bg-rose-50 text-rose-600 border border-rose-200 text-xs px-4 py-2 rounded-xl font-bold cursor-pointer">
                        🗑️ Effacer
                      </button>
                    </div>
                  </div>
                  <textarea
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="Écrivez vos notes ici...&#10;&#10;Ex:&#10;- Appeler client Alaoui pour contre-visite&#10;- Vérifier planning technicien semaine prochaine&#10;- Commander pièces détachées..."
                    className="w-full h-80 p-4 rounded-2xl border border-slate-200 text-sm text-slate-700 resize-none focus:outline-none focus:ring-2 focus:ring-dekra-green/20 focus:border-dekra-green leading-relaxed bg-slate-50"
                  />
                  <div className="text-xs text-slate-400 mt-2 text-right">{notes.length} caractères</div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
