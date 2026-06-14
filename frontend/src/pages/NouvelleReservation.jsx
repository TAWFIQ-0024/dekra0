import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';

const HEURES = ['08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30','14:00','14:30','15:00','15:30','16:00','16:30'];

export default function NouvelleReservation() {
  const [vehicules, setVehicules] = useState([]);
  const [form, setForm] = useState({ vehiculeId: '', dateRdv: '', heureRdv: '', notes: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/vehicules').then(r => setVehicules(r.data));
  }, []);

  // Date minimale = demain
  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateStr = minDate.toISOString().split('T')[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/reservations', form);
      setSuccess('Réservation créée ! Un email de confirmation vous a été envoyé.');
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur création réservation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-extrabold Outfit text-slate-850 dark:text-white mb-8 border-b border-slate-200/60 dark:border-slate-800 pb-4">
          Nouvelle <span className="gradient-text-navy font-black">Réservation</span> 📅
        </h1>

        {success ? (
          <div className="card-premium text-center py-12 bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700 rounded-3xl shadow-xl">
            <div className="text-6xl mb-4 animate-bounce">✅</div>
            <h2 className="text-2xl font-bold text-emerald-700 dark:text-emerald-450 mb-2">Réservation confirmée !</h2>
            <p className="text-slate-600 dark:text-slate-350 font-medium">{success}</p>
          </div>
        ) : (
          <div className="card-premium bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700 p-6 md:p-8 rounded-3xl shadow-xl">
            {error && <div className="bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-950/30 dark:text-rose-450 dark:border-rose-900 px-4 py-3 rounded-xl mb-5 text-sm">⚠️ {error}</div>}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Véhicule *</label>
                {vehicules.length === 0 ? (
                  <div className="bg-amber-50 border border-amber-200 text-amber-850 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900/60 px-4 py-3 rounded-xl text-sm">
                    Vous n'avez aucun véhicule enregistré.{' '}
                    <a href="/vehicules" className="underline font-bold text-amber-900 dark:text-amber-300">Ajouter un véhicule</a>
                  </div>
                ) : (
                  <select className="input-field-premium bg-white dark:bg-slate-700" value={form.vehiculeId} onChange={e => setForm({...form, vehiculeId: e.target.value})} required>
                    <option value="">Sélectionner un véhicule</option>
                    {vehicules.map(v => (
                      <option key={v.id} value={v.id}>{v.marque} {v.modele} — {v.immatriculation}</option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Date du RDV *</label>
                  <input
                    type="date"
                    className="input-field-premium"
                    min={minDateStr}
                    value={form.dateRdv}
                    onChange={e => setForm({...form, dateRdv: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Heure *</label>
                  <select className="input-field-premium bg-white dark:bg-slate-700" value={form.heureRdv} onChange={e => setForm({...form, heureRdv: e.target.value})} required>
                    <option value="">Choisir une heure</option>
                    {HEURES.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Notes (optionnel)</label>
                <textarea
                  className="input-field-premium"
                  rows={3}
                  placeholder="Problèmes constatés, bruits anormaux, remarques particulières..."
                  value={form.notes}
                  onChange={e => setForm({...form, notes: e.target.value})}
                />
              </div>

              <div className="bg-blue-50/70 border border-blue-200 dark:bg-blue-950/20 dark:text-blue-300 dark:border-blue-900/60 rounded-2xl p-5 text-sm text-blue-850">
                <p className="font-bold mb-2 text-blue-900 dark:text-blue-350">📋 Documents requis lors du passage :</p>
                <ul className="list-disc list-inside space-y-1.5 text-blue-700 dark:text-blue-450 font-medium">
                  <li>Carte grise originale du véhicule</li>
                  <li>Carte d'identité nationale (CIN) du propriétaire</li>
                  <li>Attestation d'assurance valide</li>
                </ul>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={loading || vehicules.length === 0} className="btn-primary flex-1 md:flex-initial">
                  {loading ? 'Création...' : 'Confirmer la réservation'}
                </button>
                <button type="button" onClick={() => navigate('/dashboard')} className="btn-secondary">
                  Annuler
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
