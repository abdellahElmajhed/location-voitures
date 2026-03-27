import { useState } from 'react';
import { Mail, MessageSquare, Send, User } from 'lucide-react';
import api from '../services/api';

export default function Contact() {
  const [form, setForm] = useState({ nom: '', email: '', message: '' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await api.post('/contacts', form);
      setMsg('Votre message a bien ete envoye au super admin.');
      setForm({ nom: '', email: '', message: '' });
    } catch {
      setErr("Impossible d'envoyer le message. Reessayez plus tard.");
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Contact et reclamations</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Une plainte, un probleme ou une remarque ? Ecrivez directement au super admin.
        </p>
      </div>

      {msg && <div className="alert-success animate-fade-in">{msg}</div>}
      {err && <div className="alert-error animate-fade-in">{err}</div>}

      <form className="card-surface space-y-5" onSubmit={submit}>
        <div>
          <label className="label-field" htmlFor="c-nom">
            <span className="inline-flex items-center gap-2">
              <User className="h-4 w-4" /> Nom
            </span>
          </label>
          <input
            id="c-nom"
            className="input-field"
            placeholder="Votre nom"
            value={form.nom}
            onChange={(e) => setForm({ ...form, nom: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="label-field" htmlFor="c-email">
            <span className="inline-flex items-center gap-2">
              <Mail className="h-4 w-4" /> Email
            </span>
          </label>
          <input
            id="c-email"
            type="email"
            className="input-field"
            placeholder="vous@exemple.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="label-field" htmlFor="c-msg">
            <span className="inline-flex items-center gap-2">
              <MessageSquare className="h-4 w-4" /> Reclamation / message
            </span>
          </label>
          <textarea
            id="c-msg"
            rows={5}
            className="input-field min-h-[140px] resize-y"
            placeholder="Expliquez votre probleme ou votre remarque..."
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            required
          />
        </div>
        <button type="submit" className="btn-primary w-full sm:w-auto">
          <Send className="h-4 w-4" />
          Envoyer au super admin
        </button>
      </form>
    </div>
  );
}
