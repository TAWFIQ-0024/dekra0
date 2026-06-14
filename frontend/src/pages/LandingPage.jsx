import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ROLES = [
  {
    id: 'client', icon: '🧑', title: 'Client',
    subtitle: 'Propriétaire de véhicule qui réserve son contrôle technique en ligne.',
    features: ['Créer un compte et ajouter ses véhicules','Réserver un créneau horaire','Suivre le statut en temps réel','Voir les résultats de contrôle'],
    demo: { name: 'Mohammed Alaoui', email: 'client@test.ma', password: 'Client@1234' },
    border: 'border-green-600/20 hover:border-green-500/50',
    badge: 'bg-green-900/30 text-green-300 border-green-600/30',
    bullet: 'text-green-400', iconColor: 'text-green-400',
  },
  {
    id: 'technicien', icon: '🔧', title: 'Technicien',
    subtitle: 'Agent du centre qui réalise les inspections et saisit les résultats.',
    features: ['Consulter le planning du jour','Démarrer une inspection','Saisir le résultat (Favorable / Défavorable)','Passer au prochain RDV'],
    demo: { name: 'Youssef Benali', email: 'tech@dekra.ma', password: 'Tech@1234' },
    border: 'border-emerald-500/20 hover:border-emerald-400/50',
    badge: 'bg-emerald-900/30 text-emerald-300 border-emerald-500/30',
    bullet: 'text-emerald-400', iconColor: 'text-emerald-400',
  },
  {
    id: 'admin', icon: '👑', title: 'Administrateur',
    subtitle: "Supervise l'ensemble du centre, gère les comptes et suit les statistiques.",
    features: ['Dashboard global (stats, résultats)','Créer / supprimer des comptes','Visualiser toutes les réservations','Contrôler l\'activité en temps réel'],
    demo: { name: 'DEKRA Administrateur', email: 'admin@dekra.ma', password: 'admin123' },
    border: 'border-amber-500/20 hover:border-amber-400/50',
    badge: 'bg-amber-900/30 text-amber-300 border-amber-500/30',
    bullet: 'text-amber-400', iconColor: 'text-amber-400',
  },
];

const STEPS = [
  { icon: '👤', label: 'Client réserve' },
  { icon: '📋', label: 'RDV créé' },
  { icon: '🔧', label: 'Technicien inspecte' },
  { icon: '📝', label: 'Résultat saisi' },
  { icon: '✅', label: 'Client informé' },
  { icon: '👑', label: 'Admin surveille' },
];

// Real DEKRA logo SVG
const DekraLogoLarge = () => (
  <svg width="72" height="72" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="120" height="120" rx="20" fill="white"/>
    <path d="M20 95 L60 22 L100 95 Z" fill="#006B3F"/>
    <path d="M40 95 L60 58 L80 95 Z" fill="white"/>
    <rect x="48" y="76" width="24" height="15" rx="2" fill="#006B3F"/>
  </svg>
);

export default function LandingPage() {
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-green-950/40 to-slate-900 text-white overflow-x-hidden">
      {/* BG blur */}
      <div className="fixed w-[500px] h-[500px] rounded-full bg-dekra-green/8 blur-[120px] -top-40 -right-40 pointer-events-none" />
      <div className="fixed w-[400px] h-[400px] rounded-full bg-green-600/5 blur-[100px] bottom-0 -left-40 pointer-events-none" />

      <div className="max-w-5xl mx-auto px-6 py-16">
        {/* Header */}
        <div className="text-center mb-14">
          <div className="flex justify-center mb-5">
            <DekraLogoLarge />
          </div>
          <h1 className="text-5xl font-black tracking-tighter mb-3">
            <span className="bg-gradient-to-r from-white via-green-100 to-slate-300 bg-clip-text text-transparent">DEKRA</span>
            <span className="text-dekra-green-light">.ma</span>
          </h1>
          <p className="text-slate-400 text-lg font-medium italic">
            Système de gestion du contrôle technique automobile
          </p>
          <div className="mt-3 inline-flex items-center gap-2 bg-dekra-green/10 border border-dekra-green/20 text-green-300 text-xs font-bold px-4 py-1.5 rounded-full">
            <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
            Centre El Jadida — Maroc
          </div>
        </div>

        {/* Workflow steps */}
        <div className="flex flex-wrap justify-center items-center gap-1 mb-14">
          {STEPS.map((step, i) => (
            <div key={i} className="flex items-center gap-1">
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-xl bg-white/8 border border-white/12 flex items-center justify-center text-lg backdrop-blur">
                  {step.icon}
                </div>
                <span className="text-slate-400 text-[10px] mt-1 font-medium whitespace-nowrap">{step.label}</span>
              </div>
              {i < STEPS.length - 1 && <span className="text-slate-600 text-lg mb-4 mx-1">›</span>}
            </div>
          ))}
        </div>

        <p className="text-center text-slate-400 font-bold mb-6 text-xs uppercase tracking-widest">
          Choisissez un rôle pour découvrir l'application
        </p>

        {/* Role cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          {ROLES.map(role => {
            const isSelected = selected === role.id;
            return (
              <div key={role.id} onClick={() => setSelected(isSelected ? null : role.id)}
                className={`relative rounded-3xl border p-6 cursor-pointer transition-all duration-300 bg-white/5 backdrop-blur-sm hover:bg-white/8 hover:shadow-2xl hover:-translate-y-1 ${role.border} ${isSelected ? 'ring-2 ring-dekra-green/40 bg-white/10' : ''}`}>
                {isSelected && (
                  <div className="absolute top-4 right-4 w-5 h-5 rounded-full bg-dekra-green flex items-center justify-center">
                    <span className="text-white text-xs font-black">✓</span>
                  </div>
                )}
                <div className={`text-4xl mb-3 ${role.iconColor}`}>{role.icon}</div>
                <h2 className="text-xl font-extrabold text-white mb-2">{role.title}</h2>
                <p className="text-slate-400 text-sm mb-5 leading-relaxed">{role.subtitle}</p>
                <ul className="space-y-2 mb-6">
                  {role.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                      <span className={`mt-0.5 text-xs font-black ${role.bullet}`}>→</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <div className={`rounded-xl border p-3 text-xs space-y-1 ${role.badge}`}>
                  <div className="font-bold text-white/80">👤 {role.demo.name}</div>
                  <div>✉️ {role.demo.email}</div>
                  <div>🔑 {role.demo.password}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="text-center">
          <button onClick={() => navigate('/login')}
            className="bg-dekra-green hover:bg-dekra-green-dark text-white font-bold px-12 py-4 rounded-2xl text-base transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-dekra-green/30 active:scale-95 cursor-pointer inline-flex items-center gap-2">
            Accéder à l'application →
          </button>
          <p className="text-slate-500 text-xs mt-4">
            Vous pouvez vous connecter avec n'importe quel compte depuis la page de connexion
          </p>
        </div>
      </div>
    </div>
  );
}
