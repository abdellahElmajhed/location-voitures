import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Car, Menu, Moon, Sun, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { cn } from '../lib/utils';

const linkClass = ({ isActive }) =>
  cn('nav-link', isActive && 'nav-link-active');

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={closeMobile}
          className="group flex items-center gap-2 rounded-xl px-1 py-1 transition-transform duration-200 hover:scale-[1.02]"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-800 text-white shadow-md shadow-brand-900/20 transition-shadow group-hover:shadow-lg dark:bg-brand-700">
            <Car className="h-5 w-5" aria-hidden />
          </span>
          <span className="text-lg font-bold tracking-tight text-brand-900 dark:text-white">
            Location<span className="text-brand-600 dark:text-sky-400">Tadla</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/" end className={linkClass}>
            Accueil
          </NavLink>
          <NavLink to="/cars" className={linkClass}>
            Nos voitures
          </NavLink>
          <NavLink to="/about" className={linkClass}>
            À propos
          </NavLink>
          <NavLink to="/contact" className={linkClass}>
            Contact
          </NavLink>
          {user ? (
            <>
              <NavLink to="/admin/dashboard" className={linkClass}>
                Dashboard
              </NavLink>
              <button type="button" className="btn-secondary btn-sm ml-1" onClick={logout}>
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Connexion
              </NavLink>
              <NavLink
                to="/signup"
                className={({ isActive }) =>
                  cn('btn-primary btn-sm ml-1', isActive && 'ring-2 ring-brand-500/40')
                }
              >
                Inscription
              </NavLink>
            </>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="btn-ghost rounded-xl p-2.5"
            aria-label={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <button
            type="button"
            className="btn-ghost rounded-xl p-2.5 md:hidden"
            aria-label="Ouvrir le menu"
            onClick={() => setMobileOpen((o) => !o)}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="animate-fade-in border-t border-slate-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-950 md:hidden">
          <nav className="flex flex-col gap-1">
            <NavLink to="/" end className={linkClass} onClick={closeMobile}>
              Accueil
            </NavLink>
            <NavLink to="/cars" className={linkClass} onClick={closeMobile}>
              Nos voitures
            </NavLink>
            <NavLink to="/about" className={linkClass} onClick={closeMobile}>
              À propos
            </NavLink>
            <NavLink to="/contact" className={linkClass} onClick={closeMobile}>
              Contact
            </NavLink>
            {user ? (
              <>
                <NavLink to="/admin/dashboard" className={linkClass} onClick={closeMobile}>
                  Dashboard
                </NavLink>
                <button type="button" className="btn-secondary mt-2 w-full" onClick={() => { logout(); closeMobile(); }}>
                  Déconnexion
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={linkClass} onClick={closeMobile}>
                  Connexion
                </NavLink>
                <NavLink to="/signup" className="btn-primary mt-2 text-center" onClick={closeMobile}>
                  Inscription
                </NavLink>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
