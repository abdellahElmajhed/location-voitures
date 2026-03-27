import { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import CarCard from '../components/CarCard';
import api from '../services/api';

const initialFilters = {
  marque: '',
  modele: '',
  carburant: '',
  transmission: '',
  statut: '',
  maxPrix: '',
};

export default function Cars() {
  const [cars, setCars] = useState([]);
  const [filters, setFilters] = useState(initialFilters);

  useEffect(() => {
    api.get('/cars').then((res) => setCars(res.data.data || []));
  }, []);

  const filteredCars = useMemo(
    () =>
      cars.filter(
        (c) =>
          (!filters.marque || c.marque?.toLowerCase().includes(filters.marque.toLowerCase())) &&
          (!filters.modele || c.modele?.toLowerCase().includes(filters.modele.toLowerCase())) &&
          (!filters.carburant || c.carburant === filters.carburant) &&
          (!filters.transmission || c.transmission === filters.transmission) &&
          (!filters.statut || c.statut === filters.statut) &&
          (!filters.maxPrix || Number(c.prix_jour) <= Number(filters.maxPrix))
      ),
    [cars, filters]
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Nos voitures</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Toutes les voitures restent visibles, meme quand elles sont indisponibles.
        </p>
      </div>

      <div className="card-surface">
        <div className="mb-4 flex items-center gap-2 text-slate-800 dark:text-slate-200">
          <SlidersHorizontal className="h-5 w-5 text-brand-800 dark:text-sky-400" />
          <h2 className="text-lg font-semibold">Filtres</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="label-field" htmlFor="f-marque">Marque</label>
            <input
              id="f-marque"
              className="input-field"
              placeholder="Ex. Peugeot"
              value={filters.marque}
              onChange={(e) => setFilters({ ...filters, marque: e.target.value })}
            />
          </div>
          <div>
            <label className="label-field" htmlFor="f-modele">Modele</label>
            <input
              id="f-modele"
              className="input-field"
              placeholder="Ex. 208"
              value={filters.modele}
              onChange={(e) => setFilters({ ...filters, modele: e.target.value })}
            />
          </div>
          <div>
            <label className="label-field" htmlFor="f-max">Prix max / jour (MAD)</label>
            <input
              id="f-max"
              type="number"
              min="0"
              className="input-field"
              placeholder="Ex. 500"
              value={filters.maxPrix}
              onChange={(e) => setFilters({ ...filters, maxPrix: e.target.value })}
            />
          </div>
          <div>
            <label className="label-field" htmlFor="f-carburant">Carburant</label>
            <select
              id="f-carburant"
              className="input-field"
              value={filters.carburant}
              onChange={(e) => setFilters({ ...filters, carburant: e.target.value })}
            >
              <option value="">Tous</option>
              <option value="Essence">Essence</option>
              <option value="Diesel">Diesel</option>
              <option value="Hybride">Hybride</option>
              <option value="Electrique">Electrique</option>
            </select>
          </div>
          <div>
            <label className="label-field" htmlFor="f-trans">Transmission</label>
            <select
              id="f-trans"
              className="input-field"
              value={filters.transmission}
              onChange={(e) => setFilters({ ...filters, transmission: e.target.value })}
            >
              <option value="">Toutes</option>
              <option value="Manuelle">Manuelle</option>
              <option value="Automatique">Automatique</option>
            </select>
          </div>
          <div>
            <label className="label-field" htmlFor="f-statut">Disponibilite</label>
            <select
              id="f-statut"
              className="input-field"
              value={filters.statut}
              onChange={(e) => setFilters({ ...filters, statut: e.target.value })}
            >
              <option value="">Tous les statuts</option>
              <option value="disponible">Disponible</option>
              <option value="indisponible">Indisponible</option>
              <option value="louee">Louee</option>
            </select>
          </div>
        </div>
      </div>

      <p className="text-sm text-slate-500 dark:text-slate-400">
        {filteredCars.length} vehicule{filteredCars.length !== 1 ? 's' : ''} correspondant aux criteres
      </p>

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {filteredCars.map((car) => (
          <CarCard key={car.id} car={car} showOwner />
        ))}
      </div>
      {filteredCars.length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-300 py-12 text-center text-slate-500 dark:border-slate-700 dark:text-slate-400">
          Aucun vehicule ne correspond a ces criteres.
        </p>
      )}
    </div>
  );
}
