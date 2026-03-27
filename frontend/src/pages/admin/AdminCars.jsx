import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, PlusCircle, Trash2 } from 'lucide-react';
import CarCard from '../../components/CarCard';
import api from '../../services/api';
import { cn } from '../../lib/utils';

export default function AdminCars() {
  const [cars, setCars] = useState([]);

  const loadCars = () => api.get('/cars?managed=1').then((res) => setCars(res.data.data || []));

  useEffect(() => {
    loadCars();
  }, []);

  const removeCar = async (id) => {
    if (!window.confirm('Supprimer cette voiture ?')) return;
    await api.delete(`/cars/${id}`);
    loadCars();
  };

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Gestion des voitures</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">Tableau detaille et cartes sur mobile.</p>
        </div>
        <Link to="/admin/add-car" className="btn-primary inline-flex items-center gap-2 self-start">
          <PlusCircle className="h-4 w-4" />
          Nouvelle voiture
        </Link>
      </div>

      <div className="grid gap-6 md:hidden">
        {cars.map((car) => (
          <CarCard key={car.id} car={car} adminView onDelete={removeCar} />
        ))}
      </div>

      <div className="card-surface hidden overflow-hidden p-0 md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/80">
                <th className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">Image</th>
                <th className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">Vehicule</th>
                <th className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">Marque / Modele</th>
                <th className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">Prix / jour</th>
                <th className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">Statut</th>
                <th className="px-4 py-3 text-right font-semibold text-slate-700 dark:text-slate-200">Actions</th>
              </tr>
            </thead>
            <tbody>
              {cars.map((car, i) => (
                <tr
                  key={car.id}
                  className={cn(
                    'border-b border-slate-100 transition-colors duration-200 hover:bg-brand-800/[0.04] dark:border-slate-800 dark:hover:bg-slate-800/50',
                    i % 2 === 1 && 'bg-slate-50/70 dark:bg-slate-800/20'
                  )}
                >
                  <td className="px-4 py-3">
                    <img
                      src={car.image || 'https://via.placeholder.com/80?text=+'}
                      alt=""
                      className="h-12 w-16 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                    />
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{car.nom}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                    {car.marque} · {car.modele}
                  </td>
                  <td className="px-4 py-3 font-semibold text-brand-800 dark:text-sky-400">{car.prix_jour} MAD</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {car.statut}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link
                        to={`/admin/edit-car/${car.id}`}
                        className="btn-secondary btn-sm !px-2"
                        title="Modifier"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        className="btn-danger btn-sm !px-2"
                        title="Supprimer"
                        onClick={() => removeCar(car.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {cars.length === 0 && (
          <p className="p-8 text-center text-slate-500 dark:text-slate-400">Aucune voiture enregistree.</p>
        )}
      </div>
    </section>
  );
}
