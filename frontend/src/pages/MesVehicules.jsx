import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import api from '../api/axios';

const ANNEES = Array.from({length: 30}, (_, i) => new Date().getFullYear() - i);

export default function MesVehicules() {
  const [vehicules, setVehicules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ immatriculation: '', marque: '', modele: '', annee: new Date().getFullYear() });
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/vehicules').then(r => setVehicules(r.data)).finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/vehicules', form);
      setVehicules(prev => [res.data.vehicule, ...prev]);
      setForm({ immatriculation: '', marque: '', modele: '', annee: new Date().getFullYear() });
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur ajout véhicule');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce véhicule ?')) return;
    try {
      await api.delete(`/vehicules/${id}`);
      setVehicules(prev => prev.filter(v => v.id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur suppression');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8 border-b border-slate-200/60 dark:border-slate-800 pb-4">
          <h1 className="text-3xl font-extrabold Outfit text-slate-850 dark:text-white">
            Mes <span className="gradient-text-navy font-black">Véhicules</span> 🚗
          </h1>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">
            {showForm ? 'Annuler' : '➕ Ajouter un véhicule'}
          </button>
        </div>

        {showForm && (
          <div className="card-premium mb-8 bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700 shadow-xl p-6 rounded-3xl animate-float">
            <h2 className="font-bold text-xl text-slate-850 dark:text-white mb-5 flex items-center gap-2">
              📝 Nouveau véhicule
            </h2>
            {error && <div className="bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-950/30 dark:text-rose-450 dark:border-rose-900 px-4 py-3 rounded-xl mb-5 text-sm">⚠️ {error}</div>}
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Immatriculation *</label>
                <input className="input-field-premium" placeholder="Ex: 12345-A-1" value={form.immatriculation} onChange={e => setForm({...form, immatriculation: e.target.value})} required />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Marque *</label>
                <input className="input-field-premium" placeholder="Ex: Renault, Dacia, Peugeot..." value={form.marque} onChange={e => setForm({...form, marque: e.target.value})} required />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Modèle *</label>
                <input className="input-field-premium" placeholder="Ex: Clio, Logan, 208..." value={form.modele} onChange={e => setForm({...form, modele: e.target.value})} required />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Année *</label>
                <select className="input-field-premium bg-white dark:bg-slate-700" value={form.annee} onChange={e => setForm({...form, annee: e.target.value})}>
                  {ANNEES.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div className="col-span-1 md:col-span-2 pt-2">
                <button type="submit" className="btn-primary w-full md:w-auto">
                  Ajouter le véhicule
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="text-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-dekra-green mx-auto mb-4"></div>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Chargement des véhicules...</p>
          </div>
        ) : vehicules.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/60 dark:border-slate-700 p-12 text-center shadow-lg">
            <span className="text-6xl mb-6 block animate-float">🚗</span>
            <h3 className="text-xl font-bold Outfit text-slate-850 dark:text-white mb-2">Aucun véhicule enregistré</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-6 text-sm">Veuillez enregistrer votre premier véhicule pour pouvoir effectuer un rendez-vous.</p>
            <button onClick={() => setShowForm(true)} className="btn-primary">Enregistrer mon premier véhicule</button>
          </div>
        ) : (
          <div className="grid gap-5">
            {vehicules.map(v => (
              <div key={v.id} className="card-premium bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700 p-5 rounded-3xl flex items-center justify-between hover-lift">
                <div className="flex items-center gap-5">
                  <div className="bg-gradient-to-br from-dekra-green to-dekra-green-dark text-white rounded-2xl w-14 h-14 flex items-center justify-center text-2xl shadow-md">
                    🚗
                  </div>
                  <div>
                    <h3 className="font-extrabold Outfit text-lg text-slate-850 dark:text-white">
                      {v.marque} {v.modele} <span className="text-slate-400 dark:text-slate-500 font-normal">({v.annee})</span>
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                      Immatriculation: <span className="font-mono font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded border dark:border-slate-600">{v.immatriculation}</span>
                    </p>
                    <p className="text-xs text-slate-450 dark:text-slate-500 mt-1.5 flex items-center gap-1">
                      <span>⏱️</span>
                      {v.reservations && v.reservations.length > 0
                        ? `Dernier contrôle le ${new Date(v.reservations[0].dateRdv).toLocaleDateString('fr-FR')}`
                        : 'Aucun contrôle technique enregistré'
                      }
                    </p>
                  </div>
                </div>
                <button onClick={() => handleDelete(v.id)} className="bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-950/30 dark:text-rose-450 dark:border-rose-900 border border-rose-100 dark:border-rose-900 p-3 rounded-2xl transition-all hover:scale-105 active:scale-95 cursor-pointer">
                  🗑️
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
