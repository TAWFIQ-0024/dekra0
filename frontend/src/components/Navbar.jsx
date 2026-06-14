import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import ThemeToggle from './ThemeToggle';

const roleLabels = { CLIENT: 'Client', TECHNICIEN: 'Technicien', ADMIN: 'Admin' };
const roleColors = {
  CLIENT: 'bg-green-100 text-green-800',
  TECHNICIEN: 'bg-emerald-100 text-emerald-800',
  ADMIN: 'bg-white/20 text-white border border-white/30'
};

// Real DEKRA logo (green triangle + DEKRA text style)
const DekraLogo = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="120" height="120" rx="16" fill="white"/>
    {/* DEKRA triangle arrow */}
    <path d="M20 90 L60 25 L100 90 Z" fill="#006B3F"/>
    <path d="M38 90 L60 52 L82 90 Z" fill="white"/>
    <rect x="46" y="72" width="28" height="14" rx="2" fill="#006B3F"/>
  </svg>
);

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav className="bg-dekra-green text-white shadow-lg shadow-dekra-green/20 dark:bg-dekra-green-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo DEKRA */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate(user ? '/app' : '/')}>
            <DekraLogo size={40} />
            <div>
              <span className="font-black text-xl tracking-widest text-white">DEKRA</span>
              <span className="text-green-200 text-xs font-semibold ml-2 uppercase tracking-widest hidden sm:inline-block">
                Contrôle Technique
              </span>
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center gap-3">
            <ThemeToggle />
            {user && (
              <>
                <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${roleColors[user.role]}`}>
                  {roleLabels[user.role]}
                </span>
                <span className="text-green-100 text-sm hidden md:inline font-medium">
                  {user.prenom} {user.nom}
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-white/10 hover:bg-white/25 border border-white/20 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer"
                >
                  Déconnexion
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
