import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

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

const inp = {
  width: '100%', boxSizing: 'border-box',
  background: 'rgba(0,0,0,0.3)',
  border: '1.5px solid rgba(255,255,255,0.15)',
  color: '#ffffff', borderRadius: '14px',
  padding: '16px 18px', fontSize: '15px',
  outline: 'none', caretColor: '#4ade80',
  transition: 'all 0.2s',
};

const lbl = {
  display: 'block', fontSize: '12px', fontWeight: '700',
  color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase',
  letterSpacing: '0.8px', marginBottom: '10px',
};

export default function Register() {
  const [form, setForm] = useState({ nom: '', prenom: '', email: '', telephone: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (form.password !== form.confirmPassword) return setError('Les mots de passe ne correspondent pas');
    if (form.password.length < 6) return setError('Minimum 6 caractères');
    setLoading(true);
    try {
      const { confirmPassword, ...data } = form;
      await register(data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'inscription");
      setLoading(false);
    }
  };

  const focusIn = e => { e.target.style.borderColor = '#4ade80'; e.target.style.background = 'rgba(0,0,0,0.4)'; };
  const focusOut = e => { e.target.style.borderColor = 'rgba(255,255,255,0.15)'; e.target.style.background = 'rgba(0,0,0,0.3)'; };
  const canNext = form.nom.trim() && form.prenom.trim() && form.email.trim();
  const pwMatch = form.password && form.confirmPassword && form.password === form.confirmPassword;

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

        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <DekraLogo />
          <h1 style={{ fontFamily: 'Outfit, sans-serif', color: '#fff', fontSize: '28px', fontWeight: '900', marginTop: '22px', marginBottom: '6px' }}>
            DEKRA <span style={{ color: '#4ade80' }}>Contrôle Technique</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '14px' }}>Créer votre compte client</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '28px' }}>
          {[1, 2].map((s, i) => (
            <div key={s} style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{
                width: '38px', height: '38px', borderRadius: '50%',
                background: step >= s ? '#4ade80' : 'rgba(255,255,255,0.1)',
                color: step >= s ? '#002d1a' : 'rgba(255,255,255,0.4)',
                fontWeight: '800', fontSize: '15px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.3s',
                border: step >= s ? '2px solid #4ade80' : '2px solid rgba(255,255,255,0.15)',
              }}>{s}</div>
              {i === 0 && <div style={{ width: '64px', height: '2px', background: step >= 2 ? '#4ade80' : 'rgba(255,255,255,0.12)', transition: 'background 0.4s' }} />}
            </div>
          ))}
        </div>

        <div style={{
          background: 'rgba(255,255,255,0.06)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '28px',
          padding: '44px 40px',
          boxShadow: '0 32px 80px rgba(0,0,0,0.35)',
        }}>
          <h2 style={{ color: '#fff', fontWeight: '800', fontSize: '20px', marginBottom: '28px', textAlign: 'center', fontFamily: 'Outfit, sans-serif' }}>
            {step === 1 ? '👤 Vos informations' : '🔒 Sécurité du compte'}
          </h2>

          {error && (
            <div style={{ background: 'rgba(220,38,38,0.15)', border: '1px solid rgba(220,38,38,0.3)', color: '#fca5a5', borderRadius: '12px', padding: '13px 16px', marginBottom: '22px', fontSize: '14px', display: 'flex', gap: '8px' }}>
              <span>⚠️</span><span>{error}</span>
            </div>
          )}

          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={lbl}>Nom</label>
                  <input className="dekra-input" style={inp} placeholder="Votre nom" value={form.nom}
                    onChange={e => setForm({ ...form, nom: e.target.value })}
                    onFocus={focusIn} onBlur={focusOut} autoComplete="family-name" />
                </div>
                <div>
                  <label style={lbl}>Prénom</label>
                  <input className="dekra-input" style={inp} placeholder="Votre prénom" value={form.prenom}
                    onChange={e => setForm({ ...form, prenom: e.target.value })}
                    onFocus={focusIn} onBlur={focusOut} autoComplete="given-name" />
                </div>
              </div>
              <div>
                <label style={lbl}>Email</label>
                <input className="dekra-input" type="email" style={inp} placeholder="email@exemple.com" value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  onFocus={focusIn} onBlur={focusOut} autoComplete="email" />
              </div>
              <div>
                <label style={lbl}>Téléphone <span style={{ textTransform: 'none', opacity: 0.5, fontWeight: 400 }}>(optionnel)</span></label>
                <input className="dekra-input" type="tel" style={inp} placeholder="06XXXXXXXX" value={form.telephone}
                  onChange={e => setForm({ ...form, telephone: e.target.value })}
                  onFocus={focusIn} onBlur={focusOut} autoComplete="tel" />
              </div>
              <button
                onClick={() => canNext ? (setError(''), setStep(2)) : setError('Remplissez nom, prénom et email.')}
                style={{
                  marginTop: '6px', padding: '17px', borderRadius: '14px',
                  background: canNext ? '#006B3F' : 'rgba(255,255,255,0.08)',
                  color: '#fff', border: 'none', fontSize: '16px', fontWeight: '800',
                  cursor: 'pointer', transition: 'all 0.2s',
                }}
                onMouseEnter={e => { if (canNext) e.currentTarget.style.background = '#00A851'; }}
                onMouseLeave={e => { if (canNext) e.currentTarget.style.background = '#006B3F'; }}
              >Continuer →</button>
            </div>
          )}

          {step === 2 && (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={lbl}>Mot de passe</label>
                <input className="dekra-input" type="password" style={inp} placeholder="Min. 6 caractères" value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  onFocus={focusIn} onBlur={focusOut} autoComplete="new-password" required />
              </div>
              <div>
                <label style={lbl}>Confirmer le mot de passe</label>
                <input className="dekra-input" type="password" style={inp} placeholder="••••••••" value={form.confirmPassword}
                  onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                  onFocus={focusIn} onBlur={focusOut} autoComplete="new-password" required />
              </div>
              {form.password && form.confirmPassword && (
                <div style={{ fontSize: '13px', color: pwMatch ? '#4ade80' : '#f87171', background: pwMatch ? 'rgba(74,222,128,0.08)' : 'rgba(248,113,113,0.08)', borderRadius: '10px', padding: '10px 14px' }}>
                  {pwMatch ? '✅ Mots de passe identiques' : '❌ Mots de passe différents'}
                </div>
              )}
              <div style={{ display: 'flex', gap: '12px', marginTop: '4px' }}>
                <button type="button" onClick={() => { setStep(1); setError(''); }}
                  style={{ flex: 1, padding: '16px', borderRadius: '14px', background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.7)', border: '1.5px solid rgba(255,255,255,0.12)', fontSize: '14px', fontWeight: '700', cursor: 'pointer', transition: 'all 0.2s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; }}
                >← Retour</button>
                <button type="submit" disabled={loading}
                  style={{ flex: 2, padding: '16px', borderRadius: '14px', background: loading ? 'rgba(0,107,63,0.4)' : '#006B3F', color: '#fff', border: 'none', fontSize: '16px', fontWeight: '800', cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.2s' }}
                  onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#00A851'; }}
                  onMouseLeave={e => { if (!loading) e.currentTarget.style.background = '#006B3F'; }}
                >{loading ? '⏳ Création...' : '✅ Créer mon compte'}</button>
              </div>
            </form>
          )}

          <p style={{ textAlign: 'center', fontSize: '14px', color: 'rgba(255,255,255,0.4)', marginTop: '24px' }}>
            Déjà un compte ?{' '}
            <Link to="/login" style={{ color: '#4ade80', fontWeight: '700', textDecoration: 'none' }}>Se connecter</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
