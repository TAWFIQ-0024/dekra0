import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const DEMO_ACCOUNTS = [
  { role: 'Admin', icon: '👑', email: 'admin@dekra.ma', password: 'admin123', bg: '#78350f', border: '#92400e', text: '#fef3c7' },
  { role: 'Tech', icon: '🔧', email: 'tech@dekra.ma', password: 'Tech@1234', bg: '#14532d', border: '#166534', text: '#dcfce7' },
  { role: 'Client', icon: '🚗', email: 'client@test.ma', password: 'Client@1234', bg: '#1e3a5f', border: '#1e40af', text: '#dbeafe' },
];

const DekraLogo = () => (
  <div style={{ background: '#fff', borderRadius: '22px', width: '80px', height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 32px rgba(0,0,0,0.25)', margin: '0 auto' }}>
    <svg width="50" height="50" viewBox="0 0 120 120" fill="none">
      <path d="M20 95 L60 22 L100 95 Z" fill="#006B3F"/>
      <path d="M40 95 L60 58 L80 95 Z" fill="white"/>
      <rect x="48" y="76" width="24" height="15" rx="2" fill="#006B3F"/>
    </svg>
  </div>
);

const inputCss = `
.dekra-input::placeholder { color: rgba(255,255,255,0.32); font-weight: 400; }
`;

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const user = await login(form.email, form.password);
      if (user.role === 'ADMIN') navigate('/admin');
      else if (user.role === 'TECHNICIEN') navigate('/technicien');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Email ou mot de passe incorrect');
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: '100vh', width: '100%',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(145deg, #002d1a 0%, #004D2C 45%, #006B3F 100%)',
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      padding: '40px 20px', boxSizing: 'border-box',
      position: 'relative', overflow: 'hidden',
    }}>
      <style>{inputCss}</style>
      <div style={{ position: 'fixed', width: '600px', height: '600px', borderRadius: '50%', background: 'rgba(0,168,81,0.07)', filter: 'blur(120px)', top: '-200px', right: '-200px', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', width: '400px', height: '400px', borderRadius: '50%', background: 'rgba(0,0,0,0.15)', filter: 'blur(80px)', bottom: '-100px', left: '-100px', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: '480px', position: 'relative', zIndex: 2 }}>

        <div style={{ textAlign: 'center', marginBottom: '44px' }}>
          <DekraLogo />
          <h1 style={{ fontFamily: 'Outfit, sans-serif', color: '#fff', fontSize: '30px', fontWeight: '900', marginTop: '22px', marginBottom: '6px', letterSpacing: '-0.5px' }}>
            DEKRA <span style={{ color: '#4ade80' }}>Contrôle Technique</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '15px' }}>Centre El Jadida</p>
        </div>

        <div style={{
          background: 'rgba(255,255,255,0.06)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '28px',
          padding: '44px 40px',
          boxShadow: '0 32px 80px rgba(0,0,0,0.35)',
        }}>
          <h2 style={{ color: '#fff', fontWeight: '800', fontSize: '22px', marginBottom: '32px', textAlign: 'center', fontFamily: 'Outfit, sans-serif' }}>
            Connexion au portail
          </h2>

          {error && (
            <div style={{ background: 'rgba(220,38,38,0.15)', border: '1px solid rgba(220,38,38,0.3)', color: '#fca5a5', borderRadius: '12px', padding: '13px 16px', marginBottom: '22px', fontSize: '14px', display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span>⚠️</span><span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '10px' }}>
                Adresse email
              </label>
              <input
                className="dekra-input"
                type="email"
                placeholder="votre@email.com"
                required
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                autoComplete="email"
                style={{
                  width: '100%', boxSizing: 'border-box',
                  background: 'rgba(0,0,0,0.3)',
                  border: '1.5px solid rgba(255,255,255,0.15)',
                  color: '#ffffff',
                  borderRadius: '14px',
                  padding: '16px 18px',
                  fontSize: '15px',
                  outline: 'none',
                  caretColor: '#4ade80',
                }}
                onFocus={e => { e.target.style.borderColor = '#4ade80'; e.target.style.background = 'rgba(0,0,0,0.4)'; }}
                onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.15)'; e.target.style.background = 'rgba(0,0,0,0.3)'; }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '10px' }}>
                Mot de passe
              </label>
              <input
                className="dekra-input"
                type="password"
                placeholder="••••••••"
                required
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                autoComplete="current-password"
                style={{
                  width: '100%', boxSizing: 'border-box',
                  background: 'rgba(0,0,0,0.3)',
                  border: '1.5px solid rgba(255,255,255,0.15)',
                  color: '#ffffff',
                  borderRadius: '14px',
                  padding: '16px 18px',
                  fontSize: '15px',
                  outline: 'none',
                  caretColor: '#4ade80',
                }}
                onFocus={e => { e.target.style.borderColor = '#4ade80'; e.target.style.background = 'rgba(0,0,0,0.4)'; }}
                onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.15)'; e.target.style.background = 'rgba(0,0,0,0.3)'; }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '17px',
                borderRadius: '14px',
                background: loading ? 'rgba(0,107,63,0.5)' : '#006B3F',
                color: '#fff', border: 'none',
                fontSize: '16px', fontWeight: '800',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                marginTop: '4px',
              }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#00A851'; }}
              onMouseLeave={e => { if (!loading) e.currentTarget.style.background = '#006B3F'; }}
            >
              {loading ? '⏳ Connexion...' : 'Se connecter →'}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: '14px', color: 'rgba(255,255,255,0.4)', marginTop: '22px' }}>
            Pas encore de compte ?{' '}
            <Link to="/register" style={{ color: '#4ade80', fontWeight: '700', textDecoration: 'none' }}>S'inscrire</Link>
          </p>

          <div style={{ marginTop: '30px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '26px' }}>
            <p style={{ textAlign: 'center', fontSize: '11px', fontWeight: '700', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' }}>
              👆 Connexion en 1 clic (Comptes Démo)
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
              {DEMO_ACCOUNTS.map(acc => (
                <button key={acc.role}
                  onClick={() => setForm({ email: acc.email, password: acc.password })}
                  style={{
                    background: acc.bg, border: `1px solid ${acc.border}`,
                    color: acc.text, borderRadius: '14px',
                    padding: '14px 8px', fontSize: '13px', fontWeight: '700',
                    cursor: 'pointer', display: 'flex', flexDirection: 'column',
                    alignItems: 'center', gap: '6px', transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.opacity = '0.8'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = 'translateY(0)'; }}
                >
                  <span style={{ fontSize: '22px' }}>{acc.icon}</span>
                  <span>{acc.role}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
