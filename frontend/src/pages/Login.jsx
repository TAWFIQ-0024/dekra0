import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const inputStyle = {
  width: '100%',
  background: 'rgba(255,255,255,0.12)',
  border: '1px solid rgba(255,255,255,0.2)',
  color: '#ffffff',
  borderRadius: '12px',
  padding: '12px 16px',
  fontSize: '14px',
  outline: 'none',
  transition: 'all 0.2s',
  WebkitTextFillColor: '#ffffff',
  WebkitBoxShadow: '0 0 0px 1000px rgba(0,80,40,0.7) inset',
  boxSizing: 'border-box',
};

const DekraLogo = () => (
  <div className="bg-white/90 backdrop-blur-xl border border-white/20 rounded-3xl w-16 h-16 flex items-center justify-center shadow-lg">
    <svg className="w-10 h-10" viewBox="0 0 100 100" fill="none">
      <path d="M25 15 L75 50 L25 85 L25 68 L50 50 L25 32 Z" fill="#00A851" />
      <path d="M15 25 L65 60 L15 95 L15 78 L40 60 L15 42 Z" fill="#006B3F" opacity="0.8" />
    </svg>
  </div>
);

const DEMO_ACCOUNTS = [
  { role: 'Admin', icon: '👑', email: 'admin@dekra.ma', password: 'admin123', color: 'bg-amber-50 border-amber-200 hover:bg-amber-100 text-amber-800' },
  { role: 'Tech', icon: '🔧', email: 'tech@dekra.ma', password: 'Tech@1234', color: 'bg-green-50 border-green-200 hover:bg-green-100 text-green-800' },
  { role: 'Client', icon: '🚗', email: 'client@test.ma', password: 'Client@1234', color: 'bg-blue-50 border-blue-200 hover:bg-blue-100 text-blue-800' },
];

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

  const handleAutofill = (email, password) => setForm({ email, password });

  const focusStyle = (e) => {
    e.target.style.borderColor = '#00A851';
    e.target.style.boxShadow = '0 0 0 3px rgba(0,168,81,0.2), 0 0 0px 1000px rgba(0,80,40,0.7) inset';
  };
  const blurStyle = (e) => {
    e.target.style.borderColor = 'rgba(255,255,255,0.2)';
    e.target.style.boxShadow = '0 0 0px 1000px rgba(0,80,40,0.7) inset';
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #004D2C, #006B3F, #00A851)' }}>
      <div className="fixed w-96 h-96 rounded-full bg-white/10 blur-3xl top-0 right-0 pointer-events-none" />
      <div className="fixed w-72 h-72 rounded-full bg-white/5 blur-3xl bottom-0 left-0 pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4"><DekraLogo /></div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            DEKRA <span style={{ color: '#4ade80' }}>Contrôle Technique</span>
          </h1>
          <p className="text-green-200 text-sm mt-1">Centre El Jadida</p>
        </div>

        {/* Card */}
        <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '24px', padding: '32px', boxShadow: '0 25px 50px rgba(0,0,0,0.3)' }}>
          <h2 className="text-white font-bold text-xl mb-6 text-center">Connexion au portail</h2>

          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-300 px-4 py-3 rounded-xl mb-5 text-sm flex items-center gap-2">
              <span>⚠️</span><span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>
                Adresse email
              </label>
              <input
                type="email"
                placeholder="votre@email.com"
                required
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                style={inputStyle}
                onFocus={focusStyle}
                onBlur={blurStyle}
                autoComplete="email"
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>
                Mot de passe
              </label>
              <input
                type="password"
                placeholder="••••••••"
                required
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                style={inputStyle}
                onFocus={focusStyle}
                onBlur={blurStyle}
                autoComplete="current-password"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{ padding: '14px', borderRadius: '12px', background: '#006B3F', color: '#fff', border: 'none', fontSize: '15px', fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, marginTop: '4px', transition: 'all 0.2s' }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#00A851'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#006B3F'; }}
            >
              {loading ? '⏳ Connexion...' : 'Se connecter'}
            </button>
          </form>

          <p className="text-center text-sm mt-5" style={{ color: 'rgba(255,255,255,0.4)' }}>
            Pas encore de compte ?{' '}
            <Link to="/register" style={{ color: '#4ade80', fontWeight: '600' }}>S'inscrire</Link>
          </p>

          {/* Demo accounts */}
          <div className="mt-6 border-t border-white/10 pt-5">
            <p className="text-center text-xs font-bold uppercase tracking-widest mb-3" style={{ color: 'rgba(255,255,255,0.4)' }}>
              👆 Connexion en 1 clic (Comptes Démo)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map(acc => (
                <button key={acc.role} onClick={() => handleAutofill(acc.email, acc.password)}
                  className={`${acc.color} border text-xs px-2 py-2.5 rounded-xl font-bold transition-all duration-200 cursor-pointer flex flex-col items-center gap-1`}>
                  <span className="text-lg">{acc.icon}</span>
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
