import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../hooks/useAuth';
import api from '../api/axios';

export default function NotificationsSettings() {
  const { user } = useAuth();
  const [settings, setSettings] = useState({
    emailReservationConfirmation: true,
    emailResultatControle: true,
    emailRappelProchainControle: true,
    smsNotifications: false,
    newsletter: true,
  });
  const [saved, setSaved] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/profile/settings'),
      api.get('/notifications'),
    ]).then(([settingsRes, notifRes]) => {
      setSettings(settingsRes.data.settings || settings);
      setNotifications(notifRes.data.notifications || []);
    }).finally(() => setLoading(false));
  }, []);

  const handleSettingChange = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
    setSaved(false);
  };

  const handleSaveSettings = async () => {
    try {
      await api.put('/profile/settings', settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      alert('Erreur sauvegarde paramètres');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-8">Préférences & Notifications</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Notifications Center */}
          <div className="lg:col-span-1 card">
            <h2 className="font-semibold mb-4">🔔 Centre de notifications</h2>
            <div className="space-y-3">
              {loading ? (
                <p className="text-slate-500 text-sm">Chargement...</p>
              ) : notifications.length === 0 ? (
                <p className="text-slate-400 text-sm">Aucune notification</p>
              ) : (
                notifications.slice(0, 5).map(notif => (
                  <div key={notif.id} className="bg-slate-50 rounded-lg p-3 text-sm">
                    <p className="font-medium text-slate-700">{notif.titre}</p>
                    <p className="text-slate-500 text-xs mt-1">{new Date(notif.date).toLocaleDateString('fr-FR')}</p>
                  </div>
                ))
              )}
              <button className="text-dekra-blue text-sm hover:underline font-medium w-full text-left mt-3">
                Voir toutes →
              </button>
            </div>
          </div>

          {/* Settings */}
          <div className="lg:col-span-2">
            <div className="card">
              <h2 className="font-semibold mb-6">⚙️ Paramètres de notification</h2>

              {saved && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-lg mb-6 text-sm">
                  ✅ Paramètres sauvegardés
                </div>
              )}

              <div className="space-y-4">
                {[
                  {
                    key: 'emailReservationConfirmation',
                    label: '📧 Email de confirmation de réservation',
                    description: 'Recevoir une confirmation quand vous réservez un contrôle',
                    icon: '✅'
                  },
                  {
                    key: 'emailResultatControle',
                    label: '📄 Email du résultat de contrôle',
                    description: 'Être notifié dès que le résultat est disponible',
                    icon: '📋'
                  },
                  {
                    key: 'emailRappelProchainControle',
                    label: '⏰ Rappel prochain contrôle',
                    description: '30 jours avant la date limite du contrôle',
                    icon: '🔔'
                  },
                  {
                    key: 'smsNotifications',
                    label: '📱 Notifications SMS',
                    description: 'Recevoir des SMS pour les événements importants',
                    icon: '💬',
                    beta: true
                  },
                  {
                    key: 'newsletter',
                    label: '📰 Infolettre DEKRA',
                    description: 'Actualités, conseils d\'entretien, offres spéciales',
                    icon: '📬'
                  },
                ].map(notif => (
                  <div key={notif.key} className="flex items-start gap-4 border-b pb-4 last:border-b-0">
                    <div className="mt-1">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings[notif.key]}
                          onChange={() => handleSettingChange(notif.key)}
                          className="w-5 h-5 rounded"
                        />
                        <div>
                          <div className="font-medium text-slate-800 flex items-center gap-2">
                            {notif.label}
                            {notif.beta && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">BETA</span>}
                          </div>
                          <p className="text-sm text-slate-600 mt-0.5">{notif.description}</p>
                        </div>
                      </label>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={handleSaveSettings}
                className="btn-primary w-full mt-6"
              >
                Sauvegarder les paramètres
              </button>
            </div>

            {/* Preferences additionnelles */}
            <div className="card mt-6">
              <h2 className="font-semibold mb-4">🎯 Autres préférences</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Fréquence emails</label>
                  <select className="input-field">
                    <option>Immédiatement</option>
                    <option>Regroupés (1x/jour)</option>
                    <option>Hebdomadaire</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Langue préférée</label>
                  <select className="input-field">
                    <option>Français</option>
                    <option>Arabe</option>
                    <option>English</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Fuseau horaire</label>
                  <select className="input-field">
                    <option>GMT+1 (Maroc)</option>
                    <option>GMT+0 (Londres)</option>
                    <option>GMT+2 (Europe)</option>
                  </select>
                </div>
              </div>

              <button className="btn-secondary w-full mt-4">
                Sauvegarder préférences
              </button>
            </div>

            {/* Sécurité */}
            <div className="card mt-6 bg-red-50">
              <h2 className="font-semibold mb-4 text-red-800">🔒 Zone danger</h2>

              <div className="space-y-3">
                <button className="btn-secondary w-full text-red-600 border-red-300 hover:bg-red-100">
                  Supprimer mon compte
                </button>
                <p className="text-xs text-red-700">
                  ⚠️ Cette action est irréversible. Tous vos véhicules et réservations seront supprimés.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
