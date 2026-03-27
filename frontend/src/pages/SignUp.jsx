import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SignUp() {
  const [form, setForm] = useState({ nom: '', email: '', mot_de_passe: '' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const navigate = useNavigate();
  const { signup } = useAuth();

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await signup(form);
      setMsg('Compte admin cree. Redirection vers la connexion...');
      setTimeout(() => navigate('/login'), 1200);
    } catch (error) {
      setErr(error.response?.data?.message || 'Creation du compte impossible.');
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-md flex-col justify-center py-8">
      <div className="mb-8 text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-800 text-white shadow-lg dark:bg-brand-700">
          <UserPlus className="h-7 w-7" />
        </span>
        <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Creer un admin</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Cette page cree un compte admin classique pour gerer les voitures.
        </p>
      </div>

      {msg && <div className="alert-success mb-6">{msg}</div>}
      {err && <div className="alert-error mb-6">{err}</div>}

      <form className="card-surface space-y-5 shadow-lg shadow-slate-900/5 dark:shadow-black/30" onSubmit={submit}>
        <div>
          <label className="label-field" htmlFor="s-nom">Nom</label>
          <input
            id="s-nom"
            className="input-field"
            placeholder="Votre nom"
            value={form.nom}
            onChange={(e) => setForm({ ...form, nom: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="label-field" htmlFor="s-email">
            <span className="inline-flex items-center gap-2">
              <Mail className="h-4 w-4" /> Email
            </span>
          </label>
          <input
            id="s-email"
            type="email"
            className="input-field"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="label-field" htmlFor="s-pwd">Mot de passe (min. 6 caracteres)</label>
          <input
            id="s-pwd"
            type="password"
            className="input-field"
            value={form.mot_de_passe}
            onChange={(e) => setForm({ ...form, mot_de_passe: e.target.value })}
            required
            minLength={6}
          />
        </div>
        <button type="submit" className="btn-primary w-full">
          Creer le compte admin
        </button>
        <p className="text-center text-sm text-slate-600 dark:text-slate-400">
          Deja inscrit ?{' '}
          <Link to="/login" className="font-semibold text-brand-800 underline-offset-2 hover:underline dark:text-sky-400">
            Connexion
          </Link>
        </p>
      </form>
    </div>
  );
}
