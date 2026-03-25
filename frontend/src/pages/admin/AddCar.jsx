import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save } from 'lucide-react';
import api from '../../services/api';

const initial = {
  marque: '',
  modele: '',
  nom: '',
  annee: '',
  prix_jour: '',
  carburant: '',
  transmission: '',
  places: '',
  description: '',
  image: '',
  statut: 'disponible',
};

const labels = {
  marque: 'Marque',
  modele: 'Modèle',
  nom: 'Nom affiché',
  annee: 'Année',
  prix_jour: 'Prix par jour (MAD)',
  carburant: 'Carburant',
  transmission: 'Transmission',
  places: 'Nombre de places',
  description: 'Description',
  image: 'URL de l’image',
  statut: 'Statut',
};

export default function AddCar() {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/cars', form);
      navigate('/admin/cars');
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'ajout du véhicule");
    }
  };

  const renderField = (k) => {
    const id = `add-${k}`;
    if (k === 'description') {
      return (
        <div key={k} className="sm:col-span-2">
          <label className="label-field" htmlFor={id}>{labels[k]}</label>
          <textarea
            id={id}
            rows={4}
            className="input-field min-h-[100px] resize-y"
            placeholder="Description du véhicule…"
            value={form[k]}
            onChange={(e) => setForm({ ...form, [k]: e.target.value })}
          />
        </div>
      );
    }
    if (k === 'carburant') {
      return (
        <div key={k}>
          <label className="label-field" htmlFor={id}>{labels[k]}</label>
          <select
            id={id}
            className="input-field"
            value={form[k]}
            onChange={(e) => setForm({ ...form, [k]: e.target.value })}
            required
          >
            <option value="">Choisir…</option>
            <option value="Essence">Essence</option>
            <option value="Diesel">Diesel</option>
            <option value="Hybride">Hybride</option>
            <option value="Electrique">Électrique</option>
          </select>
        </div>
      );
    }
    if (k === 'transmission') {
      return (
        <div key={k}>
          <label className="label-field" htmlFor={id}>{labels[k]}</label>
          <select
            id={id}
            className="input-field"
            value={form[k]}
            onChange={(e) => setForm({ ...form, [k]: e.target.value })}
            required
          >
            <option value="">Choisir…</option>
            <option value="Manuelle">Manuelle</option>
            <option value="Automatique">Automatique</option>
          </select>
        </div>
      );
    }
    if (k === 'statut') {
      return (
        <div key={k}>
          <label className="label-field" htmlFor={id}>{labels[k]}</label>
          <select
            id={id}
            className="input-field"
            value={form[k]}
            onChange={(e) => setForm({ ...form, [k]: e.target.value })}
            required
          >
            <option value="disponible">Disponible</option>
            <option value="indisponible">Indisponible</option>
            <option value="louee">Louée</option>
          </select>
        </div>
      );
    }
    return (
      <div key={k}>
        <label className="label-field" htmlFor={id}>{labels[k]}</label>
        <input
          id={id}
          type={k === 'annee' || k === 'prix_jour' || k === 'places' ? 'number' : 'text'}
          className="input-field"
          value={form[k]}
          onChange={(e) => setForm({ ...form, [k]: e.target.value })}
          required={k !== 'description' && k !== 'image'}
        />
      </div>
    );
  };

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Ajouter une voiture</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">Les champs marqués comme requis sont obligatoires côté API.</p>
      </div>
      {error && <div className="alert-error">{error}</div>}
      <form className="card-surface space-y-6" onSubmit={submit}>
        <div className="grid gap-5 sm:grid-cols-2">
          {Object.keys(initial).map((k) => renderField(k))}
        </div>
        <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-6 dark:border-slate-800">
          <button type="submit" className="btn-primary">
            <Save className="h-4 w-4" />
            Enregistrer
          </button>
          <button type="button" className="btn-secondary" onClick={() => navigate('/admin/cars')}>
            Annuler
          </button>
        </div>
      </form>
    </section>
  );
}
