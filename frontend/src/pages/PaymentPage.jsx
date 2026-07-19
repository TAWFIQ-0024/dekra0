import { useState } from 'react';
import { useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';

export default function PaymentPage() {
  const { controleId } = useParams();
  const [controle, setControle] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Tarifs selon résultat
  const TARIFS = {
    FAVORABLE: 200,        // MAD
    CONTRE_VISITE: 250,
    DEFAVORABLE: 300,
  };

  const handlePay = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post(`/controles/${controleId}/pay`, {
        amount: TARIFS[controle.resultat],
        method: paymentMethod,
      });

      setSuccess(`Paiement réussi! Facture envoyée par email.`);
      setTimeout(() => window.location.href = '/dashboard', 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur paiement');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Paiement Contrôle Technique</h1>

        {success ? (
          <div className="card text-center py-12 bg-green-50">
            <div className="text-5xl mb-4">✅</div>
            <h2 className="text-xl font-semibold text-green-700 mb-2">{success}</h2>
          </div>
        ) : (
          <div className="card">
            {error && <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">{error}</div>}

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-700">
                <strong>Montant à payer:</strong> {TARIFS[controle?.resultat] || 0} MAD
              </p>
              <p className="text-xs text-blue-600 mt-1">Résultat: {controle?.resultat}</p>
            </div>

            <form onSubmit={handlePay} className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-3">Méthode de paiement</label>
                <div className="space-y-2">
                  {[
                    { value: 'card', label: '💳 Carte bancaire' },
                    { value: 'transfer', label: '🏦 Virement bancaire' },
                    { value: 'cash', label: '💵 Espèces (à l\'agence)' },
                  ].map(opt => (
                    <label key={opt.value} className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-slate-50">
                      <input
                        type="radio"
                        name="payment"
                        value={opt.value}
                        checked={paymentMethod === opt.value}
                        onChange={e => setPaymentMethod(e.target.value)}
                      />
                      <span className="font-medium">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {paymentMethod === 'card' && (
                <div className="space-y-4 border-t pt-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Numéro de carte</label>
                    <input type="text" className="input-field" placeholder="0000 0000 0000 0000" maxLength="19" required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Expiration (MM/YY)</label>
                      <input type="text" className="input-field" placeholder="12/28" maxLength="5" required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">CVV</label>
                      <input type="text" className="input-field" placeholder="123" maxLength="4" required />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'transfer' && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm text-yellow-800">
                  <p className="font-medium mb-2">Coordonnées bancaires:</p>
                  <p>RIB: 001-345-0000123456789012</p>
                  <p>IBAN: MA64001345000012345678901234</p>
                  <p className="text-xs mt-2">Reference: CONTROLE-{controleId}</p>
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
                {loading ? 'Traitement...' : `Payer ${TARIFS[controle?.resultat] || 0} MAD`}
              </button>
            </form>

            <p className="text-xs text-slate-500 mt-4 text-center">
              🔒 Paiement sécurisé | Vos données sont chiffrées
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
