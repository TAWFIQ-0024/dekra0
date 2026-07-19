import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ROLES = [
  {
    id: 'client', icon: '🧑', title: 'Client',
    subtitle: 'Propriétaire de véhicule qui réserve son contrôle technique en ligne.',
    features: ['Créer un compte et ajouter ses véhicules', 'Réserver un créneau horaire', 'Suivre le statut en temps réel', 'Voir les résultats de contrôle'],
    demo: { name: 'Mohammed Alaoui', email: 'client@test.ma', password: 'Client@1234' },
    accent: '#4ade80', accentBg: 'rgba(74,222,128,0.08)', badgeBg: 'rgba(0,60,30,0.7)', badgeBorder: 'rgba(74,222,128,0.2)',
  },
  {
    id: 'technicien', icon: '🔧', title: 'Technicien',
    subtitle: 'Agent du centre qui réalise les inspections et saisit les résultats.',
    features: ['Consulter le planning du jour', 'Démarrer une inspection', 'Saisir le résultat (Favorable / Défavorable)', 'Passer au prochain RDV'],
    demo: { name: 'Youssef Benali', email: 'tech@dekra.ma', password: 'Tech@1234' },
    accent: '#34d399', accentBg: 'rgba(52,211,153,0.08)', badgeBg: 'rgba(0,50,25,0.7)', badgeBorder: 'rgba(52,211,153,0.2)',
  },
  {
    id: 'admin', icon: '👑', title: 'Administrateur',
    subtitle: "Supervise l'ensemble du centre, gère les comptes et suit les statistiques.",
    features: ['Dashboard global (stats, résultats)', 'Créer / supprimer des comptes', 'Visualiser toutes les réservations', "Contrôler l'activité en temps réel"],
    demo: { name: 'DEKRA Administrateur', email: 'admin@dekra.ma', password: 'admin123' },
    accent: '#fbbf24', accentBg: 'rgba(251,191,36,0.08)', badgeBg: 'rgba(50,30,0,0.7)', badgeBorder: 'rgba(251,191,36,0.2)',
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

const DekraLogo = () => (
  <div style={{ background: '#fff', borderRadius: '28px', width: '110px', height: '110px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 48px rgba(0,0,0,0.35)', margin: '0 auto' }}>
    <svg width="68" height="68" viewBox="0 0 120 120" fill="none">
      <path d="M20 95 L60 22 L100 95 Z" fill="#006B3F"/>
      <path d="M40 95 L60 58 L80 95 Z" fill="white"/>
      <rect x="48" y="76" width="24" height="15" rx="2" fill="#006B3F"/>
    </svg>
  </div>
);

export default function LandingPage() {
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: '100vh', width: '100%',
      background: 'linear-gradient(160deg, #0a1a10 0%, #0d2818 30%, #0f3520 60%, #0a2010 100%)',
      color: '#fff',
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      overflowX: 'hidden',
      position: 'relative',
    }}>
      {/* Blobs */}
      <div style={{ position: 'fixed', width: '800px', height: '800px', borderRadius: '50%', background: 'rgba(0,168,81,0.06)', filter: 'blur(140px)', top: '-250px', right: '-250px', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', width: '600px', height: '600px', borderRadius: '50%', background: 'rgba(0,107,63,0.08)', filter: 'blur(120px)', bottom: '-150px', left: '-150px', pointerEvents: 'none' }} />

      <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '110px 48px' }}>

        {/* HERO */}
        <div style={{ textAlign: 'center', marginBottom: '100px' }}>
          <DekraLogo />
          <h1 style={{
            fontFamily: 'Outfit, sans-serif',
            fontSize: 'clamp(64px, 10vw, 110px)',
            fontWeight: '900', lineHeight: 1.0,
            marginTop: '36px', marginBottom: '24px',
            letterSpacing: '-4px',
          }}>
            <span style={{ background: 'linear-gradient(135deg, #fff 0%, #d1fae5 60%, #a7f3d0 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>DEKRA</span>
            <span style={{ color: '#4ade80' }}>.ma</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '24px', fontStyle: 'italic', fontWeight: '500', marginBottom: '30px' }}>
            Système de gestion du contrôle technique automobile
          </p>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', background: 'rgba(0,168,81,0.1)', border: '1px solid rgba(0,168,81,0.25)', color: '#4ade80', fontSize: '15px', fontWeight: '700', padding: '12px 26px', borderRadius: '100px' }}>
            <span style={{ width: '9px', height: '9px', background: '#4ade80', borderRadius: '50%', display: 'inline-block' }} />
            Centre El Jadida — Maroc
          </div>
        </div>

        {/* WORKFLOW */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '8px', marginBottom: '100px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '28px', padding: '44px 36px' }}>
          {STEPS.map((step, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: '68px', height: '68px', borderRadius: '20px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px' }}>
                  {step.icon}
                </div>
                <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: '13px', marginTop: '12px', fontWeight: '600', whiteSpace: 'nowrap' }}>{step.label}</span>
              </div>
              {i < STEPS.length - 1 && <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '26px', marginBottom: '24px' }}>›</span>}
            </div>
          ))}
        </div>

        {/* LABEL */}
        <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2.5px', marginBottom: '40px' }}>
          Choisissez un rôle pour découvrir l'application
        </p>

        {/* ROLE CARDS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '32px', marginBottom: '80px' }}>
          {ROLES.map(role => {
            const isSel = selected === role.id;
            return (
              <div key={role.id}
                onClick={() => setSelected(isSel ? null : role.id)}
                style={{
                  position: 'relative', borderRadius: '32px',
                  border: isSel ? `1.5px solid ${role.accent}` : '1px solid rgba(255,255,255,0.07)',
                  padding: '44px 36px', cursor: 'pointer',
                  background: isSel ? role.accentBg : 'rgba(255,255,255,0.04)',
                  backdropFilter: 'blur(12px)',
                  transition: 'all 0.3s',
                  boxShadow: isSel ? `0 0 60px ${role.accent}20` : '0 6px 24px rgba(0,0,0,0.2)',
                }}
                onMouseEnter={e => { if (!isSel) { e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; e.currentTarget.style.transform = 'translateY(-6px)'; } }}
                onMouseLeave={e => { if (!isSel) { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.transform = 'translateY(0)'; } }}
              >
                {isSel && (
                  <div style={{ position: 'absolute', top: '22px', right: '22px', width: '30px', height: '30px', borderRadius: '50%', background: role.accent, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ color: '#002d1a', fontSize: '16px', fontWeight: '900' }}>✓</span>
                  </div>
                )}
                <div style={{ fontSize: '54px', marginBottom: '22px' }}>{role.icon}</div>
                <h2 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '28px', fontWeight: '900', color: '#fff', marginBottom: '14px' }}>{role.title}</h2>
                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '15px', lineHeight: 1.75, marginBottom: '30px' }}>{role.subtitle}</p>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '30px', listStyle: 'none', padding: 0 }}>
                  {role.features.map((f, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', fontSize: '15px', color: 'rgba(255,255,255,0.78)' }}>
                      <span style={{ color: role.accent, fontWeight: '900', fontSize: '13px', marginTop: '3px', flexShrink: 0 }}>→</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <div style={{ background: role.badgeBg, border: `1px solid ${role.badgeBorder}`, borderRadius: '18px', padding: '20px 22px', fontSize: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ fontWeight: '700', color: '#fff' }}>👤 {role.demo.name}</div>
                  <div style={{ color: 'rgba(255,255,255,0.6)' }}>✉️ {role.demo.email}</div>
                  <div style={{ color: 'rgba(255,255,255,0.6)' }}>🔑 {role.demo.password}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div style={{ textAlign: 'center' }}>
          <button onClick={() => navigate('/login')}
            style={{ background: '#006B3F', color: '#fff', border: 'none', padding: '26px 76px', borderRadius: '22px', fontSize: '20px', fontWeight: '800', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 10px 40px rgba(0,107,63,0.4)', letterSpacing: '0.3px' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#00A851'; e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 20px 50px rgba(0,168,81,0.4)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#006B3F'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 10px 40px rgba(0,107,63,0.4)'; }}
          >
            Accéder à l'application →
          </button>
          <p style={{ color: 'rgba(255,255,255,0.22)', fontSize: '14px', marginTop: '22px' }}>
            Vous pouvez vous connecter avec n'importe quel compte depuis la page de connexion
          </p>
        </div>

      </div>
    </div>
  );
}
