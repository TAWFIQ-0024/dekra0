import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../hooks/useAuth';
import api from '../api/axios';

export default function DashboardClient() {
  const { user } = useAuth();
  const [vehicules, setVehicules] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/vehicules')
      .then(r => setVehicules(r.data))
      .finally(() => setLoading(false));
  }, []);

  const hasVehicule = vehicules.length > 0;

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-900 transition-colors duration-300">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-12">

        {/* Welcome */}
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-dekra-green/10 rounded-3xl flex items-center justify-center mx-auto mb-5">
            <svg width="40" height="40" viewBox="0 0 120 120" fill="none">
              <path d="M18 96 L60 20 L102 96 Z" fill="#006B3F"/>
              <path d="M38 96 L60 54 L82 96 Z" fill="white"/>
              <rect x="47" y="74" width="26" height="16" rx="3" fill="#006B3F"/>
            </svg>
          </div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white mb-2">
            Bonjour, <span className="gradient-text-navy">{user?.prenom} {user?.nom}</span> 👋
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Réservez votre contrôle technique en 2 étapes simples
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-dekra-green mx-auto"/>
          </div>
        ) : (
          <div className="space-y-4">

            {/* Step 1 — Véhicule */}
            <div
              onClick={() => navigate('/vehicules')}
              className={`bg-white dark:bg-slate-800 rounded-2xl border-2 p-6 flex items-start gap-5 transition-all duration-300 cursor-pointer group hover:shadow-lg hover:-translate-y-0.5 ${
                hasVehicule
                  ? 'border-emerald-200 dark:border-emerald-800'
                  : 'border-dekra-green/40 hover:border-dekra-green'
              }`}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-xl flex-shrink-0 transition-transform group-hover:scale-105 ${
                hasVehicule ? 'bg-emerald-500' : 'bg-dekra-green'
              }`}>
                {hasVehicule ? '✓' : '1'}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg text-slate-800 dark:text-white mb-1">
                  🚗 {hasVehicule ? 'Véhicule enregistré' : 'Ajouter votre véhicule'}
                </h3>
                {hasVehicule ? (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {vehicules.map(v => (
                      <span key={v.id} className="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 text-xs px-3 py-1.5 rounded-lg font-semibold border border-emerald-100 dark:border-emerald-900">
                        {v.marque} {v.modele} — {v.immatriculation}
                      </span>
                    ))}
                    <span className="bg-slate-50 dark:bg-slate-700 text-slate-500 text-xs px-3 py-1.5 rounded-lg font-medium border border-slate-100 dark:border-slate-600">
                      + Ajouter un autre
                    </span>
                  </div>
                ) : (
                  <>
                    <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                      Enregistrez votre véhicule avec immatriculation, marque, modèle et année.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {['Immatriculation', 'Marque', 'Modèle', 'Année'].map(f => (
                        <span key={f} className="bg-dekra-green/10 text-dekra-green text-xs px-2.5 py-1 rounded-lg font-semibold">{f}</span>
                      ))}
                    </div>
                  </>
                )}
              </div>
              <span className="text-dekra-green font-bold text-xl group-hover:translate-x-1 transition-transform">→</span>
            </div>

            {/* Step 2 — Réservation */}
            <div
              onClick={() => hasVehicule && navigate('/reservation/nouvelle')}
              className={`bg-white dark:bg-slate-800 rounded-2xl border-2 p-6 flex items-start gap-5 transition-all duration-300 ${
                hasVehicule
                  ? 'border-dekra-green/40 hover:border-dekra-green cursor-pointer group hover:shadow-lg hover:-translate-y-0.5'
                  : 'border-slate-200 dark:border-slate-700 opacity-50 cursor-not-allowed'
              }`}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl flex-shrink-0 transition-transform ${
                hasVehicule
                  ? 'bg-dekra-green text-white group-hover:scale-105'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
              }`}>
                2
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg text-slate-800 dark:text-white mb-1">
                  📅 Réserver un rendez-vous
                </h3>
                {hasVehicule ? (
                  <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                    Choisissez une date et un créneau horaire disponible pour votre contrôle technique.
                  </p>
                ) : (
                  <p className="text-slate-400 text-xs italic">
                    ⟵ Disponible après l'ajout d'un véhicule
                  </p>
                )}
              </div>
              {hasVehicule && (
                <span className="text-dekra-green font-bold text-xl group-hover:translate-x-1 transition-transform">→</span>
              )}
            </div>

            {/* CTA principal */}
            {!hasVehicule && (
              <div className="pt-4 text-center">
                <button onClick={() => navigate('/vehicules')} className="btn-primary px-8 py-3.5 text-base">
                  🚗 Commencer — Ajouter mon véhicule
                </button>
              </div>
            )}
            {hasVehicule && (
              <div className="pt-4 text-center">
                <button onClick={() => navigate('/reservation/nouvelle')} className="btn-primary px-8 py-3.5 text-base">
                  📅 Prendre rendez-vous
                </button>
              </div>
            )}

          </div>
        )}
      </div>
    </div>
  );
}
