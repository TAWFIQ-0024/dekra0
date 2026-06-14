import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Register() {
  const [form, setForm] = useState({ nom: '', prenom: '', email: '', telephone: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // step 1 = identité, step 2 = sécurité
  const { register } = useAuth();
  const navigate = useNavigate();

  const inp = {
    width: '100%', background: 'rgba(255,255,255,0.11)', border: '1.5px solid rgba(255,255,255,0.2)',
    color: '#fff', borderRadius: '12px', padding: '13px 16px', fontSize: '14.5px', outline: 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s', WebkitTextFillColor: '#fff',
    WebkitBoxShadow: '0 0 0px 1000px rgba(0,70,35,0.85) inset', boxSizing: 'border-box',
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) return setError('Les mots de passe ne correspondent pas');
    if (form.password.length < 6) return setError('Mot de passe — minimum 6 caractères');
    setLoading(true);
    try {
      const { confirmPassword, ...data } = form;
      await register(data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'inscription');
      setLoading(false);
    }
  };

  const focus = e => { e.target.style.borderColor = '#4ade80'; e.target.style.boxShadow = '0 0 0 3px rgba(74,222,128,0.18), 0 0 0px 1000px rgba(0,70,35,0.85) inset'; };
  const blur  = e => { e.target.style.borderColor = 'rgba(255,255,255,0.2)'; e.target.style.boxShadow = '0 0 0px 1000px rgba(0,70,35,0.85) inset'; };
  const lbl   = { display: 'block', fontSize: '11px', fontWeight: '700', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: '6px' };
  const canGoStep2 = form.nom.trim() && form.prenom.trim() && form.email.trim();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(145deg,#003d22,#005c35,#00874f)', padding: '24px 16px', position: 'relative', overflow: 'hidden' }}>
      {/* Blur decorations */}
      <div style={{ position:'absolute', width:'350px', height:'350px', borderRadius:'50%', background:'rgba(255,255,255,0.06)', filter:'blur(60px)', top:'-80px', right:'-60px', pointerEvents:'none' }} />
      <div style={{ position:'absolute', width:'280px', height:'280px', borderRadius:'50%', background:'rgba(255,255,255,0.04)', filter:'blur(50px)', bottom:'-60px', left:'-40px', pointerEvents:'none' }} />

      <div style={{ width: '100%', maxWidth: '430px', position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{ background: 'rgba(255,255,255,0.92)', borderRadius: '22px', width: '62px', height: '62px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px', boxShadow: '0 8px 32px rgba(0,0,0,0.18)' }}>
            <svg width="38" height="38" viewBox="0 0 100 100" fill="none">
              <path d="M25 15 L75 50 L25 85 L25 68 L50 50 L25 32 Z" fill="#00A851"/>
              <path d="M15 25 L65 60 L15 95 L15 78 L40 60 L15 42 Z" fill="#006B3F" opacity="0.75"/>
            </svg>
          </div>
          <h1 style={{ color: '#fff', fontSize: '22px', fontWeight: '800', margin: 0 }}>
            DEKRA <span style={{ color: '#4ade80' }}>Contrôle Technique</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '13px', marginTop: '5px' }}>Créer votre compte client</p>
        </div>

        {/* Steps indicator */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0', marginBottom: '20px' }}>
          {[1,2].map((s, i) => (
            <div key={s} style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: step >= s ? '#4ade80' : 'rgba(255,255,255,0.15)', color: step >= s ? '#003d22' : 'rgba(255,255,255,0.5)', fontWeight: '800', fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s' }}>{s}</div>
              {i === 0 && <div style={{ width: '50px', height: '2px', background: step >= 2 ? '#4ade80' : 'rgba(255,255,255,0.15)', transition: 'background 0.3s' }} />}
            </div>
          ))}
        </div>

        {/* Card */}
        <div style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '22px', padding: '28px 26px', boxShadow: '0 20px 60px rgba(0,0,0,0.25)' }}>
          <h2 style={{ color: '#fff', fontWeight: '700', fontSize: '17px', marginBottom: '20px', textAlign: 'center' }}>
            {step === 1 ? '👤 Vos informations' : '🔒 Sécurité du compte'}
          </h2>

          {error && (
            <div style={{ background: 'rgba(220,38,38,0.15)', border: '1px solid rgba(220,38,38,0.3)', color: '#fca5a5', borderRadius: '10px', padding: '11px 14px', marginBottom: '16px', fontSize: '13px', display: 'flex', gap: '8px' }}>
              ⚠️ {error}
            </div>
          )}

          {/* STEP 1 */}
          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={lbl}>Nom</label>
                  <input style={inp} placeholder="Alaoui" value={form.nom} onChange={e => setForm({...form, nom: e.target.value})} onFocus={focus} onBlur={blur} autoComplete="family-name" />
                </div>
                <div>
                  <label style={lbl}>Prénom</label>
                  <input style={inp} placeholder="Mohammed" value={form.prenom} onChange={e => setForm({...form, prenom: e.target.value})} onFocus={focus} onBlur={blur} autoComplete="given-name" />
                </div>
              </div>
              <div>
                <label style={lbl}>Email</label>
                <input type="email" style={inp} placeholder="email@exemple.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} onFocus={focus} onBlur={blur} autoComplete="email" />
              </div>
              <div>
                <label style={lbl}>Téléphone <span style={{ opacity: 0.5, textTransform: 'none', letterSpacing: 0 }}>(optionnel)</span></label>
                <input type="tel" style={inp} placeholder="0661234567" value={form.telephone} onChange={e => setForm({...form, telephone: e.target.value})} onFocus={focus} onBlur={blur} autoComplete="tel" />
              </div>
              <button
                onClick={() => { if (canGoStep2) { setError(''); setStep(2); } else setError('Remplissez nom, prénom et email.'); }}
                style={{ marginTop: '6px', padding: '13px', borderRadius: '12px', background: canGoStep2 ? '#005c35' : 'rgba(255,255,255,0.1)', color: '#fff', border: 'none', fontSize: '14.5px', fontWeight: '700', cursor: 'pointer', transition: 'background 0.2s' }}
                onMouseEnter={e => { if (canGoStep2) e.currentTarget.style.background = '#00874f'; }}
                onMouseLeave={e => { if (canGoStep2) e.currentTarget.style.background = '#005c35'; }}
              >
                Continuer →
              </button>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={lbl}>Mot de passe</label>
                <input type="password" style={inp} placeholder="Min. 6 caractères" value={form.password} onChange={e => setForm({...form, password: e.target.value})} onFocus={focus} onBlur={blur} autoComplete="new-password" required />
              </div>
              <div>
                <label style={lbl}>Confirmer le mot de passe</label>
                <input type="password" style={inp} placeholder="••••••••" value={form.confirmPassword} onChange={e => setForm({...form, confirmPassword: e.target.value})} onFocus={focus} onBlur={blur} autoComplete="new-password" required />
              </div>
              {form.password && form.confirmPassword && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: form.password === form.confirmPassword ? '#4ade80' : '#f87171' }}>
                  {form.password === form.confirmPassword ? '✅ Mots de passe identiques' : '❌ Mots de passe différents'}
                </div>
              )}
              <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                <button type="button" onClick={() => { setStep(1); setError(''); }}
                  style={{ flex: '1', padding: '13px', borderRadius: '12px', background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)', border: '1.5px solid rgba(255,255,255,0.15)', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>
                  ← Retour
                </button>
                <button type="submit" disabled={loading}
                  style={{ flex: '2', padding: '13px', borderRadius: '12px', background: loading ? 'rgba(255,255,255,0.1)' : '#005c35', color: '#fff', border: 'none', fontSize: '14.5px', fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer', transition: 'background 0.2s' }}
                  onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#00874f'; }}
                  onMouseLeave={e => { if (!loading) e.currentTarget.style.background = '#005c35'; }}>
                  {loading ? '⏳ Création...' : '✅ Créer mon compte'}
                </button>
              </div>
            </form>
          )}

          <p style={{ textAlign: 'center', fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginTop: '18px' }}>
            Déjà un compte ?{' '}
            <Link to="/login" style={{ color: '#4ade80', fontWeight: '700', textDecoration: 'none' }}>Se connecter</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
