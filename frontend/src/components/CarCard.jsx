import { Link } from 'react-router-dom';
import { Fuel, Gauge, Users } from 'lucide-react';
import { cn } from '../lib/utils';

const statusStyles = {
  disponible: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300',
  indisponible: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  louee: 'bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200',
};

export default function CarCard({ car, adminView = false, showOwner = false, onDelete }) {
  const statut = (car.statut || '').toLowerCase();
  const badgeClass = statusStyles[statut] || 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';

  return (
    <article
      className={cn(
        'group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm shadow-slate-900/5 transition-all duration-300 dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-black/30',
        'hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-900/10 dark:hover:shadow-black/50'
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img
          src={car.image || 'https://via.placeholder.com/400x250?text=Voiture'}
          alt={car.nom}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span
          className={cn(
            'absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize backdrop-blur-sm',
            badgeClass
          )}
        >
          {car.statut || '-'}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">{car.nom}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {car.marque} · {car.modele}
            {car.annee ? ` · ${car.annee}` : ''}
          </p>
          {showOwner && (car.admin_nom || car.admin_email) && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Ajoutee par {car.admin_nom || 'Admin'}{car.admin_email ? ` (${car.admin_email})` : ''}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-3 text-xs text-slate-600 dark:text-slate-400">
          {car.carburant && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">
              <Fuel className="h-3.5 w-3.5" /> {car.carburant}
            </span>
          )}
          {car.transmission && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">
              <Gauge className="h-3.5 w-3.5" /> {car.transmission}
            </span>
          )}
          {car.places != null && car.places !== '' && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">
              <Users className="h-3.5 w-3.5" /> {car.places} places
            </span>
          )}
        </div>
        <div className="mt-auto flex items-end justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <p className="text-xl font-bold text-brand-800 dark:text-sky-400">
            {car.prix_jour}
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400"> MAD/j</span>
          </p>
          {!adminView ? (
            <Link
              to={`/cars/${car.id}`}
              className="btn-primary btn-sm shrink-0 transition-transform duration-200 hover:scale-[1.02]"
            >
              Voir details
            </Link>
          ) : (
            <div className="flex flex-wrap justify-end gap-2">
              <Link to={`/admin/edit-car/${car.id}`} className="btn-secondary btn-sm">
                Modifier
              </Link>
              <button type="button" className="btn-danger btn-sm" onClick={() => onDelete(car.id)}>
                Supprimer
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
