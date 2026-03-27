import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, Upload } from 'lucide-react';
import api from '../../services/api';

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
  statut: 'Statut',
};

const editableKeys = ['marque', 'modele', 'nom', 'annee', 'prix_jour', 'carburant', 'transmission', 'places', 'description', 'statut'];

export default function EditCar() {
  const { id } = useParams();
  const [form, setForm] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/cars/${id}`).then((res) => setForm(res.data.data));
  }, [id]);

  const imagePreview = useMemo(() => {
    if (imageFile) return URL.createObjectURL(imageFile);
    return form?.image || '';
  }, [form?.image, imageFile]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = new FormData();
      payload.append('_method', 'PUT');
      editableKeys.forEach((key) => payload.append(key, form[key] ?? ''));
      if (form?.image) payload.append('image', form.image);
      if (imageFile) payload.append('image_file', imageFile);
      await api.post(`/cars/${id}`, payload);
      navigate('/admin/cars');
    } catch (err) {
      setError(err.response?.data?.message || 'Mise a jour impossible');
    }
  };

  if (!form) {
    return (
      <div className="flex min-h-[200px] items-center justify-center text-slate-500 dark:text-slate-400">
        Chargement...
      </div>
    );
  }

  const renderField = (key) => {
    const inputId = `edit-${key}`;
    const label = labels[key] || key;

    if (key === 'description') {
      return (
        <div key={key} className="sm:col-span-2">
          <label className="label-field" htmlFor={inputId}>{label}</label>
          <textarea
            id={inputId}
            rows={4}
            className="input-field min-h-[100px] resize-y"
            value={form[key] ?? ''}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          />
        </div>
      );
    }

    if (key === 'carburant') {
      return (
        <div key={key}>
          <label className="label-field" htmlFor={inputId}>{label}</label>
          <select
            id={inputId}
            className="input-field"
            value={form[key] ?? ''}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          >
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
          <label className="label-field" htmlFor={inputId}>{label}</label>
          <select
            id={inputId}
            className="input-field"
            value={form[key] ?? ''}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          >
            <option value="Manuelle">Manuelle</option>
            <option value="Automatique">Automatique</option>
          </select>
        </div>
      );
    }

    if (key === 'statut') {
      return (
        <div key={key}>
          <label className="label-field" htmlFor={inputId}>{label}</label>
          <select
            id={inputId}
            className="input-field"
            value={form[key] ?? ''}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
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
        <label className="label-field" htmlFor={inputId}>{label}</label>
        <input
          id={inputId}
          type={['annee', 'prix_jour', 'places'].includes(key) ? 'number' : 'text'}
          className="input-field"
          value={form[key] ?? ''}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        />
      </div>
    );
  };

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Modifier la voiture</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">ID #{id}</p>
      </div>
      {error && <div className="alert-error">{error}</div>}
      <form className="card-surface space-y-6" onSubmit={submit}>
        <div className="grid gap-5 sm:grid-cols-2">
          {editableKeys.map((key) => renderField(key))}
          <div className="sm:col-span-2">
            <label className="label-field" htmlFor="edit-image">Photo de la voiture</label>
            <label
              htmlFor="edit-image"
              className="flex min-h-[140px] cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center text-slate-500 transition-colors hover:border-brand-500 hover:text-brand-800 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400 dark:hover:border-sky-500 dark:hover:text-sky-400"
            >
              <Upload className="h-6 w-6" />
              <span>{imageFile ? imageFile.name : 'Cliquez pour remplacer limage actuelle'}</span>
            </label>
            <input
              id="edit-image"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
            />
            {imagePreview && (
              <img
                src={imagePreview}
                alt="Apercu"
                className="mt-4 h-40 w-full rounded-2xl object-cover ring-1 ring-slate-200 dark:ring-slate-700"
              />
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-6 dark:border-slate-800">
          <button type="submit" className="btn-primary">
            <Save className="h-4 w-4" />
            Mettre a jour
          </button>
          <button type="button" className="btn-secondary" onClick={() => navigate('/admin/cars')}>
            Annuler
          </button>
        </div>
      </form>
    </section>
  );
}
