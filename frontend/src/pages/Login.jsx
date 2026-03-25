import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, LogIn, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', mot_de_passe: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(form);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Connexion échouée');
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-md flex-col justify-center py-8">
      <div className="mb-8 text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-800 text-white shadow-lg dark:bg-brand-700">
          <LogIn className="h-7 w-7" />
        </span>
        <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Connexion admin</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Accédez au tableau de bord LocationTadla</p>
      </div>

      {error && <div className="alert-error mb-6">{error}</div>}

      <form className="card-surface space-y-5 shadow-lg shadow-slate-900/5 dark:shadow-black/30" onSubmit={submit}>
        <div>
          <label className="label-field" htmlFor="l-email">
            <span className="inline-flex items-center gap-2">
              <Mail className="h-4 w-4" /> Email
            </span>
          </label>
          <input
            id="l-email"
            type="email"
            className="input-field"
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="label-field" htmlFor="l-pwd">
            <span className="inline-flex items-center gap-2">
              <KeyRound className="h-4 w-4" /> Mot de passe
            </span>
          </label>
          <input
            id="l-pwd"
            type="password"
            className="input-field"
            autoComplete="current-password"
            value={form.mot_de_passe}
            onChange={(e) => setForm({ ...form, mot_de_passe: e.target.value })}
            required
          />
        </div>
        <button type="submit" className="btn-primary w-full">
          Se connecter
        </button>
        <p className="text-center text-sm text-slate-600 dark:text-slate-400">
          Pas encore de compte ?{' '}
          <Link to="/signup" className="font-semibold text-brand-800 underline-offset-2 hover:underline dark:text-sky-400">
            Créer un compte
          </Link>
        </p>
      </form>
    </div>
  );
}
