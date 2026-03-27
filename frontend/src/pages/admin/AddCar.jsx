import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Upload } from 'lucide-react';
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
  statut: 'disponible',
};

const labels = {
  marque: 'Marque',
  modele: 'Modele',
  nom: 'Nom affiche',
  annee: 'Annee',
  prix_jour: 'Prix par jour (MAD)',
  carburant: 'Carburant',
  transmission: 'Transmission',
  places: 'Nombre de places',
  description: 'Description',
  image_file: 'Photo de la voiture',
  statut: 'Statut',
};

export default function AddCar() {
  const [form, setForm] = useState(initial);
  const [imageFile, setImageFile] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = new FormData();
      Object.entries(form).forEach(([key, value]) => payload.append(key, value));
      if (imageFile) payload.append('image_file', imageFile);
      await api.post('/cars', payload);
      navigate('/admin/cars');
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'ajout du vehicule");
    }
  };

  const renderField = (key) => {
    const id = `add-${key}`;

    if (key === 'description') {
      return (
        <div key={key} className="sm:col-span-2">
          <label className="label-field" htmlFor={id}>{labels[key]}</label>
          <textarea
            id={id}
            rows={4}
            className="input-field min-h-[100px] resize-y"
            placeholder="Description du vehicule..."
            value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          />
        </div>
      );
    }

    if (key === 'carburant') {
      return (
        <div key={key}>
          <label className="label-field" htmlFor={id}>{labels[key]}</label>
          <select
            id={id}
            className="input-field"
            value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            required
          >
            <option value="">Choisir...</option>
            <option value="Essence">Essence</option>
            <option value="Diesel">Diesel</option>
            <option value="Hybride">Hybride</option>
            <option value="Electrique">Electrique</option>
          </select>
        </div>
      );
    }

    if (key === 'transmission') {
      return (
        <div key={key}>
          <label className="label-field" htmlFor={id}>{labels[key]}</label>
          <select
            id={id}
            className="input-field"
            value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            required
          >
            <option value="">Choisir...</option>
            <option value="Manuelle">Manuelle</option>
            <option value="Automatique">Automatique</option>
          </select>
        </div>
      );
    }

    if (key === 'statut') {
      return (
        <div key={key}>
          <label className="label-field" htmlFor={id}>{labels[key]}</label>
          <select
            id={id}
            className="input-field"
            value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            required
          >
            <option value="disponible">Disponible</option>
            <option value="indisponible">Indisponible</option>
            <option value="louee">Louee</option>
          </select>
        </div>
      );
    }

    return (
      <div key={key}>
        <label className="label-field" htmlFor={id}>{labels[key]}</label>
        <input
          id={id}
          type={['annee', 'prix_jour', 'places'].includes(key) ? 'number' : 'text'}
          className="input-field"
          value={form[key]}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          required={key !== 'description'}
        />
      </div>
    );
  };

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Ajouter une voiture</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">Choisissez une vraie photo depuis votre appareil au lieu dun simple lien.</p>
      </div>
      {error && <div className="alert-error">{error}</div>}
      <form className="card-surface space-y-6" onSubmit={submit}>
        <div className="grid gap-5 sm:grid-cols-2">
          {Object.keys(initial).map((key) => renderField(key))}
          <div className="sm:col-span-2">
            <label className="label-field" htmlFor="add-image">{labels.image_file}</label>
            <label
              htmlFor="add-image"
              className="flex min-h-[140px] cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center text-slate-500 transition-colors hover:border-brand-500 hover:text-brand-800 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400 dark:hover:border-sky-500 dark:hover:text-sky-400"
            >
              <Upload className="h-6 w-6" />
              <span>{imageFile ? imageFile.name : 'Cliquez pour choisir une image'}</span>
            </label>
            <input
              id="add-image"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
            />
            {imageFile && (
              <img
                src={URL.createObjectURL(imageFile)}
                alt="Apercu"
                className="mt-4 h-40 w-full rounded-2xl object-cover ring-1 ring-slate-200 dark:ring-slate-700"
              />
            )}
          </div>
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
