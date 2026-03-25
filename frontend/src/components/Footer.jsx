import { Car } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-8 md:flex-row md:items-start">
          <div className="flex max-w-md flex-col items-center text-center md:items-start md:text-left">
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-800 text-white dark:bg-brand-700">
                <Car className="h-4 w-4" />
              </span>
              <span className="text-base font-bold text-slate-900 dark:text-white">LocationTadla</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Plateforme moderne de location de voitures. Flotte soignée, tarifs transparents et réservation simple.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-8 text-sm md:justify-end">
            <div className="flex flex-col gap-2">
              <span className="font-semibold text-slate-900 dark:text-white">Navigation</span>
              <Link to="/cars" className="text-slate-600 transition-colors hover:text-brand-800 dark:text-slate-400 dark:hover:text-sky-400">
                Catalogue
              </Link>
              <Link to="/about" className="text-slate-600 transition-colors hover:text-brand-800 dark:text-slate-400 dark:hover:text-sky-400">
                À propos
              </Link>
              <Link to="/contact" className="text-slate-600 transition-colors hover:text-brand-800 dark:text-slate-400 dark:hover:text-sky-400">
                Contact
              </Link>
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-semibold text-slate-900 dark:text-white">Compte</span>
              <Link to="/login" className="text-slate-600 transition-colors hover:text-brand-800 dark:text-slate-400 dark:hover:text-sky-400">
                Connexion admin
              </Link>
            </div>
          </div>
        </div>
        <div className="mt-10 border-t border-slate-200 pt-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-500">
          © {new Date().getFullYear()} LocationTadla — Tous droits réservés.
        </div>
      </div>
    </footer>
  );
}
