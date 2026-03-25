import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Fuel, Gauge, Tag, Users } from 'lucide-react';
import api from '../services/api';

export default function CarDetails() {
  const { id } = useParams();
  const [car, setCar] = useState(null);

  useEffect(() => {
    api.get(`/cars/${id}`).then((res) => setCar(res.data.data));
  }, [id]);

  if (!car) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-slate-500 dark:text-slate-400">Chargement…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/cars"
        className="btn-ghost btn-sm -ml-2 inline-flex items-center gap-2 text-slate-600 dark:text-slate-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour au catalogue
      </Link>

      <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-lg shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-black/30">
        <div className="grid gap-0 lg:grid-cols-2">
          <div className="relative aspect-[4/3] bg-slate-100 lg:aspect-auto lg:min-h-[420px] dark:bg-slate-800">
            <img
              src={car.image || 'https://via.placeholder.com/700x350?text=Voiture'}
              alt={car.nom}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-10">
            <p className="text-sm font-medium uppercase tracking-wider text-brand-800 dark:text-sky-400">
              {car.marque} · {car.modele}
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{car.nom}</h1>
            {car.annee && (
              <p className="mt-1 flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <Calendar className="h-4 w-4" />
                Année {car.annee}
              </p>
            )}
            <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">{car.description || 'Aucune description.'}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              {car.carburant && (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-sm dark:bg-slate-800">
                  <Fuel className="h-4 w-4 text-brand-800 dark:text-sky-400" />
                  {car.carburant}
                </span>
              )}
              {car.transmission && (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-sm dark:bg-slate-800">
                  <Gauge className="h-4 w-4 text-brand-800 dark:text-sky-400" />
                  {car.transmission}
                </span>
              )}
              {car.places != null && car.places !== '' && (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-sm dark:bg-slate-800">
                  <Users className="h-4 w-4 text-brand-800 dark:text-sky-400" />
                  {car.places} places
                </span>
              )}
              {car.statut && (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-sm capitalize dark:bg-slate-800">
                  <Tag className="h-4 w-4 text-brand-800 dark:text-sky-400" />
                  {car.statut}
                </span>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-slate-100 pt-6 dark:border-slate-800">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">À partir de</p>
                <p className="text-3xl font-bold text-brand-800 dark:text-sky-400">
                  {car.prix_jour} <span className="text-lg font-medium text-slate-500">MAD / jour</span>
                </p>
              </div>
              <Link to="/contact" className="btn-primary">
                Nous contacter
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
