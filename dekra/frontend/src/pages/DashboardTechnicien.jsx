import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';

export default function DashboardTechnicien() {
  const [planning, setPlanning] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reservations/today')
      .then(r => setPlanning(r.data))
      .catch(err => console.error('Error fetching today reservations:', err))
      .finally(() => setLoading(false));
  }, []);

  const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const updateStatut = async (id, statut) => {
    try {
      await api.put(`/reservations/${id}/statut`, { statut });
      setPlanning(prev => prev.map(r => r.id === id ? {...r, statut} : r));
    } catch (err) {
      alert('Erreur lors de la mise à jour du statut');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-900 transition-colors duration-300">
      <Navbar />
      
      <div className="max-w-6xl mx-auto px-4 py-10">
        
        {/* Header section with modern design */}
        <div className="mb-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200/60 dark:border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight Outfit gradient-text-navy">
              Planning des Inspections
            </h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium capitalize mt-1.5 flex items-center gap-2">
              <span className="text-lg">📅</span> {today}
            </p>
          </div>
          <div className="bg-white dark:bg-slate-800 px-4 py-2 rounded-xl border border-slate-200/80 dark:border-slate-700 shadow-sm flex items-center gap-2 w-max">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Mode Technicien En Ligne</span>
          </div>
        </div>

        {/* Stats section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {[
            { label: 'Total RDV', value: planning.length, icon: '📋', color: 'from-blue-500/10 to-indigo-500/5 text-blue-700 dark:text-blue-300 border-blue-100 dark:border-blue-900/50 shadow-blue-500/5' },
            { label: 'En attente / Confirmés', value: planning.filter(r => r.statut === 'EN_ATTENTE' || r.statut === 'CONFIRMEE').length, icon: '⏳', color: 'from-amber-500/10 to-orange-500/5 text-amber-700 dark:text-amber-300 border-amber-100 dark:border-amber-900/50 shadow-amber-500/5' },
            { label: 'Terminés', value: planning.filter(r => r.statut === 'TERMINEE').length, icon: '✅', color: 'from-emerald-500/10 to-green-500/5 text-emerald-700 dark:text-emerald-300 border-emerald-100 dark:border-emerald-900/50 shadow-emerald-500/5' },
          ].map(s => (
            <div key={s.label} className={`bg-gradient-to-br ${s.color} border rounded-2xl p-6 flex items-center justify-between shadow-xl hover-lift`}>
              <div>
                <div className="text-sm font-bold uppercase tracking-wider opacity-85">{s.label}</div>
                <div className="text-4xl font-extrabold Outfit mt-2">{s.value}</div>
              </div>
              <div className="text-4xl bg-white/60 dark:bg-slate-800/60 p-3 rounded-2xl border border-white dark:border-slate-700 shadow-sm">{s.icon}</div>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-dekra-green mx-auto mb-4"></div>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Chargement du planning...</p>
          </div>
        ) : planning.length === 0 ? (
          <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-3xl border border-slate-200/60 dark:border-slate-700 shadow-xl p-12 text-center hover-lift max-w-2xl mx-auto">
            <span className="text-6xl mb-6 block animate-float">🎉</span>
            <h3 className="text-2xl font-bold Outfit text-slate-800 dark:text-white mb-2">Aucun rendez-vous à venir</h3>
            <p className="text-slate-500 dark:text-slate-400 font-medium max-w-md mx-auto">
              Toutes les inspections sont terminées ou aucun rendez-vous n'est prévu aujourd'hui.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {planning.map(r => (
              <div key={r.id} className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/60 dark:border-slate-700 shadow-xl p-6 transition-all duration-300 hover:shadow-2xl hover:border-slate-300/80 dark:hover:border-slate-650 hover-lift relative overflow-hidden">
                
                {/* Left Accent Status Border */}
                <div className={`absolute left-0 top-0 bottom-0 w-2.5 ${
                  r.statut === 'EN_ATTENTE' ? 'bg-amber-400' :
                  r.statut === 'CONFIRMEE' ? 'bg-blue-500' :
                  r.statut === 'EN_COURS' ? 'bg-orange-500' :
                  r.statut === 'TERMINEE' ? 'bg-emerald-500' : 'bg-slate-300'
                }`}></div>

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pl-4">
                  
                  {/* Left Column: Time & Vehicle & Client Details */}
                  <div className="flex flex-col sm:flex-row items-start gap-5">
                    
                    {/* Time Badge */}
                    <div className="bg-gradient-to-br from-dekra-green to-dekra-green-dark text-white rounded-2xl px-5 py-4 text-center min-w-[90px] shadow-lg shadow-blue-900/15">
                      <div className="text-xs uppercase font-bold tracking-wider text-green-200">
                        {(() => {
                          const rdv = new Date(r.dateRdv);
                          const today = new Date(); today.setHours(0,0,0,0);
                          const tomorrow = new Date(today); tomorrow.setDate(today.getDate()+1);
                          rdv.setHours(0,0,0,0);
                          if (rdv.getTime() === today.getTime()) return 'Aujourd\'hui';
                          if (rdv.getTime() === tomorrow.getTime()) return 'Demain';
                          return rdv.toLocaleDateString('fr-FR', {day:'2-digit', month:'short'});
                        })()}
                      </div>
                      <div className="text-2xl font-extrabold Outfit mt-1">{r.heureRdv}</div>
                    </div>

                    {/* Client & Car info */}
                    <div>
                      <h3 className="font-bold text-xl text-slate-800 dark:text-white Outfit">
                        {r.client?.prenom} {r.client?.nom}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-sm font-medium">
                        <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          📞 {r.client?.telephone || 'Aucun numéro'}
                        </span>
                        <span className="text-slate-300 dark:text-slate-600">|</span>
                        <span className="text-slate-700 dark:text-slate-300 flex items-center gap-1.5 font-semibold">
                          🚗 {r.vehicule?.marque} {r.vehicule?.modele}
                          <span className="bg-slate-100 dark:bg-slate-700 text-slate-750 dark:text-slate-300 font-mono text-xs px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-600">
                            {r.vehicule?.immatriculation}
                          </span>
                        </span>
                      </div>
                      
                      {r.notes && (
                        <div className="mt-3 p-3 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-100 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-400 font-medium flex gap-2 items-start">
                          <span>📝</span>
                          <span className="italic">{r.notes}</span>
                        </div>
                      )}
                    </div>

                  </div>

                  {/* Right Column: Status Badge & Interactive Action Buttons */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between sm:justify-start gap-4 border-t lg:border-t-0 border-slate-100 dark:border-slate-700 pt-4 lg:pt-0">
                    
                    {/* Status Badge */}
                    <span className={`
                      ${r.statut === 'EN_ATTENTE' ? 'badge-en-attente' : ''}
                      ${r.statut === 'CONFIRMEE' ? 'badge-confirmee' : ''}
                      ${r.statut === 'EN_COURS' ? 'bg-orange-50 text-orange-700 border border-orange-200 dark:bg-orange-950/30 dark:text-orange-400 dark:border-orange-900 text-xs px-3 py-1.5 rounded-full font-semibold flex items-center gap-1.5 w-max' : ''}
                      ${r.statut === 'TERMINEE' ? 'badge-terminee' : ''}
                    `}>
                      {r.statut === 'EN_ATTENTE' && <span>⏳</span>}
                      {r.statut === 'CONFIRMEE' && <span>📅</span>}
                      {r.statut === 'EN_COURS' && <span>⚡</span>}
                      {r.statut === 'TERMINEE' && <span>✅</span>}
                      {r.statut.replace('_', ' ')}
                    </span>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      {r.statut === 'EN_ATTENTE' && (
                        <button 
                          onClick={() => updateStatut(r.id, 'EN_COURS')} 
                          className="bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100 dark:bg-orange-950/30 dark:text-orange-400 dark:border-orange-900 text-xs px-4 py-2.5 rounded-xl font-bold transition-all duration-200 active:scale-95 transform cursor-pointer"
                        >
                          ⚡ Démarrer l'inspection
                        </button>
                      )}
                      {(r.statut === 'EN_COURS' || r.statut === 'CONFIRMEE') && !r.controle && (
                        <Link 
                          to={`/controle/${r.id}`} 
                          className="btn-primary text-xs px-4 py-2.5 flex items-center gap-1.5"
                        >
                          📝 Saisir résultat
                        </Link>
                      )}
                      {r.controle && (
                        <span className={`text-xs px-4 py-2.5 rounded-xl font-bold border flex items-center gap-1.5 shadow-sm ${
                          r.controle.resultat === 'FAVORABLE' 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900' 
                            : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-450 dark:border-rose-900'
                        }`}>
                          {r.controle.resultat === 'FAVORABLE' ? '🎯 Favorable' : '⚠️ Contre-visite'}
                        </span>
                      )}
                    </div>

                  </div>

                </div>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
