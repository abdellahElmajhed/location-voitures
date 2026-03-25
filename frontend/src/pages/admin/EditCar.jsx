import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save } from 'lucide-react';
import api from '../../services/api';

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

export default function EditCar() {
  const { id } = useParams();
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/cars/${id}`).then((res) => setForm(res.data.data));
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.put(`/cars/${id}`, form);
      navigate('/admin/cars');
    } catch (err) {
      setError(err.response?.data?.message || 'Mise à jour impossible');
    }
  };

  if (!form) {
    return (
      <div className="flex min-h-[200px] items-center justify-center text-slate-500 dark:text-slate-400">
        Chargement…
      </div>
    );
  }

  const keys = Object.keys(form).filter((k) => !['id', 'admin_id', 'date_creation'].includes(k));

  const renderField = (k) => {
    const id = `edit-${k}`;
    const label = labels[k] || k;

    if (k === 'description') {
      return (
        <div key={k} className="sm:col-span-2">
          <label className="label-field" htmlFor={id}>{label}</label>
          <textarea
            id={id}
            rows={4}
            className="input-field min-h-[100px] resize-y"
            value={form[k] ?? ''}
            onChange={(e) => setForm({ ...form, [k]: e.target.value })}
          />
        </div>
      );
    }
    if (k === 'carburant') {
      return (
        <div key={k}>
          <label className="label-field" htmlFor={id}>{label}</label>
          <select
            id={id}
            className="input-field"
            value={form[k] ?? ''}
            onChange={(e) => setForm({ ...form, [k]: e.target.value })}
          >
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
          <label className="label-field" htmlFor={id}>{label}</label>
          <select
            id={id}
            className="input-field"
            value={form[k] ?? ''}
            onChange={(e) => setForm({ ...form, [k]: e.target.value })}
          >
            <option value="Manuelle">Manuelle</option>
            <option value="Automatique">Automatique</option>
          </select>
        </div>
      );
    }
    if (k === 'statut') {
      return (
        <div key={k}>
          <label className="label-field" htmlFor={id}>{label}</label>
          <select
            id={id}
            className="input-field"
            value={form[k] ?? ''}
            onChange={(e) => setForm({ ...form, [k]: e.target.value })}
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
        <label className="label-field" htmlFor={id}>{label}</label>
        <input
          id={id}
          type={['annee', 'prix_jour', 'places'].includes(k) ? 'number' : 'text'}
          className="input-field"
          value={form[k] ?? ''}
          onChange={(e) => setForm({ ...form, [k]: e.target.value })}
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
          {keys.map((k) => renderField(k))}
        </div>
        <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-6 dark:border-slate-800">
          <button type="submit" className="btn-primary">
            <Save className="h-4 w-4" />
            Mettre à jour
          </button>
          <button type="button" className="btn-secondary" onClick={() => navigate('/admin/cars')}>
            Annuler
          </button>
        </div>
      </form>
    </section>
  );
}
