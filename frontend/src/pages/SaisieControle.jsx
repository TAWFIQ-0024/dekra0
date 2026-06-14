import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';

export default function SaisieControle() {
  const { reservationId } = useParams();
  const navigate = useNavigate();
  const [reservation, setReservation] = useState(null);
  const [loadingResa, setLoadingResa] = useState(true);
  const [form, setForm] = useState({
    reservationId,
    resultat: '',
    observations: '',
    kilometrage: '',
    prochainControle: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Charge les infos de la réservation pour afficher les détails véhicule/client
  useEffect(() => {
    api.get('/reservations/today')
      .then(res => {
        const found = res.data.find(r => r.id === parseInt(reservationId));
        setReservation(found || null);
      })
      .catch(() => {})
      .finally(() => setLoadingResa(false));
  }, [reservationId]);

  // Quand on choisit le résultat, pré-remplir la date prochain contrôle
  const handleResultat = (val) => {
    const today = new Date();
    let next = new Date(today);
    if (val === 'FAVORABLE') {
      next.setFullYear(next.getFullYear() + 1); // +1 an
    } else if (val === 'CONTRE_VISITE') {
      next.setMonth(next.getMonth() + 2); // +2 mois
    } else {
      next = null; // défavorable → pas de prochain auto
    }
    setForm(f => ({
      ...f,
      resultat: val,
      prochainControle: next ? next.toISOString().split('T')[0] : '',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.resultat) { setError('Veuillez sélectionner un résultat.'); return; }
    if (!form.kilometrage) { setError('Veuillez saisir le kilométrage.'); return; }
    setLoading(true);
    try {
      await api.post('/controles', form);
      navigate('/technicien');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur enregistrement contrôle');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8">

        <h1 className="text-3xl font-extrabold Outfit text-slate-850 dark:text-white mb-2 border-b border-slate-200/60 dark:border-slate-800 pb-4">
          Saisie du <span className="gradient-text-navy font-black">Résultat de Contrôle</span> 📝
        </h1>

        {/* Infos véhicule & client */}
        {!loadingResa && reservation && (
          <div className="mt-4 mb-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700 shadow-md p-5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Informations du rendez-vous</div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-slate-400 text-xs block">Client</span>
                <span className="font-bold text-slate-800 dark:text-white">
                  {reservation.client?.prenom} {reservation.client?.nom}
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-xs block">Téléphone</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {reservation.client?.telephone || '—'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-xs block">Véhicule</span>
                <span className="font-bold text-slate-800 dark:text-white">
                  {reservation.vehicule?.marque} {reservation.vehicule?.modele}
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-xs block">Immatriculation</span>
                <span className="font-mono font-bold bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded text-slate-700 dark:text-slate-200">
                  {reservation.vehicule?.immatriculation}
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-xs block">Année véhicule</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {reservation.vehicule?.annee || '—'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-xs block">Heure RDV</span>
                <span className="font-bold text-dekra-green">{reservation.heureRdv}</span>
              </div>
            </div>
            {reservation.notes && (
              <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-950/20 rounded-xl border border-amber-100 dark:border-amber-900 text-sm text-amber-800 dark:text-amber-300 flex gap-2">
                <span>📝</span>
                <span className="italic">{reservation.notes}</span>
              </div>
            )}
          </div>
        )}

        {/* Guide technicien */}
        <div className="mb-6 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-2xl p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2">Guide de saisie</div>
          <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
            <li>✅ <strong>Favorable</strong> — Véhicule conforme, aucun défaut majeur. Prochain CT dans 1 an.</li>
            <li>⚠️ <strong>Contre-visite</strong> — Défauts mineurs à corriger. Client revient dans 2 mois.</li>
            <li>❌ <strong>Défavorable</strong> — Défauts rédhibitoires. Véhicule non autorisé à circuler.</li>
          </ul>
        </div>

        <div className="card-premium bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700 p-6 md:p-8 rounded-3xl shadow-xl">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-900 px-4 py-3 rounded-xl mb-5 text-sm">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Résultat */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                Résultat du contrôle *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { value: 'FAVORABLE', label: '✅ Favorable', color: 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-450' },
                  { value: 'CONTRE_VISITE', label: '⚠️ Contre-visite', color: 'border-amber-500 bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-450' },
                  { value: 'DEFAVORABLE', label: '❌ Défavorable', color: 'border-rose-500 bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-450' },
                ].map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleResultat(opt.value)}
                    className={`border-2 rounded-2xl p-3.5 text-sm font-bold transition-all transform active:scale-95 cursor-pointer ${
                      form.resultat === opt.value
                        ? opt.color + ' border-2 shadow-md'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-355 hover:border-slate-300 dark:hover:border-slate-600 bg-transparent'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Kilométrage */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Kilométrage actuel du véhicule *
              </label>
              <input
                type="number"
                className="input-field-premium"
                placeholder="Ex: 120000  (relevé sur le compteur)"
                value={form.kilometrage}
                onChange={e => setForm({ ...form, kilometrage: e.target.value })}
                required
                min="0"
              />
              <p className="text-xs text-slate-400 mt-1">Relevez le kilométrage affiché sur le tableau de bord du véhicule.</p>
            </div>

            {/* Observations */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Observations / Défauts constatés
              </label>
              <textarea
                className="input-field-premium"
                rows={5}
                placeholder={
                  form.resultat === 'FAVORABLE'
                    ? "Ex: Véhicule en bon état général. Freins corrects, éclairage fonctionnel, pneumatiques OK."
                    : form.resultat === 'CONTRE_VISITE'
                    ? "Ex: Pneu avant gauche usé (< 1.6mm). Feu stop droit défectueux à remplacer."
                    : form.resultat === 'DEFAVORABLE'
                    ? "Ex: Système de freinage défaillant — distance d'arrêt hors norme. Circulation interdite."
                    : "Décrivez les points inspectés : freins, éclairage, pneus, carrosserie, échappement, direction..."
                }
                value={form.observations}
                onChange={e => setForm({ ...form, observations: e.target.value })}
              />
            </div>

            {/* Prochain contrôle */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Date du prochain contrôle technique
              </label>
              <input
                type="date"
                className="input-field-premium"
                value={form.prochainControle}
                onChange={e => setForm({ ...form, prochainControle: e.target.value })}
                min={new Date().toISOString().split('T')[0]}
              />
              <p className="text-xs text-slate-400 mt-1">
                {form.resultat === 'FAVORABLE' && '✅ Favorable → pré-rempli à +1 an (modifiable si nécessaire)'}
                {form.resultat === 'CONTRE_VISITE' && '⚠️ Contre-visite → pré-rempli à +2 mois'}
                {form.resultat === 'DEFAVORABLE' && '❌ Défavorable → laissez vide ou indiquez une date après réparations'}
                {!form.resultat && 'Sera pré-rempli automatiquement selon le résultat choisi.'}
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={!form.resultat || !form.kilometrage || loading}
                className="btn-primary flex-1 md:flex-initial"
              >
                {loading ? 'Enregistrement...' : '💾 Enregistrer le contrôle'}
              </button>
              <button type="button" onClick={() => navigate('/technicien')} className="btn-secondary">
                Retour
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
