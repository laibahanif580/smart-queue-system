import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, LayoutDashboard, Users, Eye, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 glass border-b border-lavender-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg ticket-gradient flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-sm">#</span>
            </div>
            <span className="font-display font-bold text-lg text-gradient">SmartQueue</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/live" className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${isActive('/live') ? 'text-lavender-600' : 'text-gray-500 hover:text-lavender-600'}`}>
              <Eye size={15} /> Live View
            </Link>
            {user ? (
              <>
                <Link
                  to={isAdmin ? '/admin' : '/dashboard'}
                  className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${isActive(isAdmin ? '/admin' : '/dashboard') ? 'text-lavender-600' : 'text-gray-500 hover:text-lavender-600'}`}
                >
                  <LayoutDashboard size={15} />
                  {isAdmin ? 'Admin Panel' : 'Dashboard'}
                </Link>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full ticket-gradient flex items-center justify-center text-white text-xs font-bold">
                      {user.name[0].toUpperCase()}
                    </div>
                    <span className="text-sm text-gray-600 font-medium">{user.name.split(' ')[0]}</span>
                  </div>
                  <button onClick={handleLogout} className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-red-500 transition-colors">
                    <LogOut size={15} /> Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="btn-secondary text-sm py-2 px-4">Sign In</Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-4">Get Started</Link>
              </div>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button className="md:hidden p-2 text-gray-500" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-lavender-100 py-4 space-y-3 animate-slide-up">
            <Link to="/live" className="block px-2 py-2 text-sm text-gray-600 hover:text-lavender-600" onClick={() => setMenuOpen(false)}>
              Live View
            </Link>
            {user ? (
              <>
                <Link to={isAdmin ? '/admin' : '/dashboard'} className="block px-2 py-2 text-sm text-gray-600 hover:text-lavender-600" onClick={() => setMenuOpen(false)}>
                  {isAdmin ? 'Admin Panel' : 'Dashboard'}
                </Link>
                <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="block px-2 py-2 text-sm text-red-500 w-full text-left">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="block px-2 py-2 text-sm text-lavender-700" onClick={() => setMenuOpen(false)}>Sign In</Link>
                <Link to="/register" className="block px-2 py-2 text-sm text-lavender-700 font-medium" onClick={() => setMenuOpen(false)}>Register</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
