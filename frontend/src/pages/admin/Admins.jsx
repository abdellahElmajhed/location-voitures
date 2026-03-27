import { useEffect, useState } from 'react';
import { Bell, Shield, ShieldAlert, ShieldCheck } from 'lucide-react';
import api from '../../services/api';

const emptyNotification = {
  title: '',
  message: '',
};

export default function Admins() {
  const [admins, setAdmins] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [forms, setForms] = useState({});

  const loadAdmins = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admins');
      setAdmins(res.data.data || []);
      const contactsRes = await api.get('/contacts');
      setContacts(contactsRes.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Chargement impossible');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdmins();
  }, []);

  const updateStatus = async (adminId, status) => {
    setError('');
    setMessage('');
    try {
      const res = await api.put(`/admins/${adminId}/status`, { status });
      setMessage(res.data.message);
      loadAdmins();
    } catch (err) {
      setError(err.response?.data?.message || 'Mise a jour impossible');
    }
  };

  const sendNotification = async (adminId) => {
    const form = forms[adminId] || emptyNotification;
    setError('');
    setMessage('');
    try {
      const res = await api.post(`/admins/${adminId}/notifications`, form);
      setMessage(res.data.message);
      setForms((current) => ({ ...current, [adminId]: emptyNotification }));
      loadAdmins();
    } catch (err) {
      setError(err.response?.data?.message || 'Envoi impossible');
    }
  };

  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Suivi des admins</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">Le super admin surveille les comptes, les bloque si besoin et leur envoie des notifications.</p>
      </div>

      {message && <div className="alert-success">{message}</div>}
      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <div className="card-surface text-slate-500 dark:text-slate-400">Chargement...</div>
      ) : admins.length === 0 ? (
        <div className="card-surface text-slate-500 dark:text-slate-400">Aucun admin gestionnaire trouve.</div>
      ) : (
        <div className="grid gap-6">
          <section className="card-surface space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Messages et reclamations</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Les messages envoyes depuis la page contact arrivent ici pour le super admin.</p>
            </div>
            {contacts.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">Aucune reclamation pour le moment.</p>
            ) : (
              <div className="grid gap-4">
                {contacts.map((contact) => (
                  <article key={contact.id} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">{contact.nom}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{contact.email}</p>
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400">{contact.date_creation}</span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{contact.message}</p>
                  </article>
                ))}
              </div>
            )}
          </section>

          {admins.map((admin) => {
            const form = forms[admin.id] || emptyNotification;
            const isBlocked = admin.status === 'blocked';

            return (
              <article key={admin.id} className="card-surface space-y-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex items-start gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      <Shield className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{admin.nom}</h2>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{admin.email}</p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Compte cree le {admin.date_creation}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${isBlocked ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'}`}>
                      {isBlocked ? 'Bloque' : 'Actif'}
                    </span>
                    <button
                      type="button"
                      className={isBlocked ? 'btn-secondary btn-sm' : 'btn-danger btn-sm'}
                      onClick={() => updateStatus(admin.id, isBlocked ? 'active' : 'blocked')}
                    >
                      {isBlocked ? <ShieldCheck className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
                      {isBlocked ? 'Debloquer' : 'Bloquer'}
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                  <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/50">
                    <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Voitures</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{admin.total_voitures}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/50">
                    <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Disponibles</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{admin.disponibles}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/50">
                    <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Louees</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{admin.louees}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/50">
                    <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Indisponibles</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{admin.indisponibles}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/50">
                    <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Notifications</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{admin.total_notifications}</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-brand-800 dark:text-sky-400" />
                    <h3 className="font-semibold text-slate-900 dark:text-white">Envoyer une notification</h3>
                  </div>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <input
                      className="input-field"
                      placeholder="Titre"
                      value={form.title}
                      onChange={(e) => setForms((current) => ({ ...current, [admin.id]: { ...form, title: e.target.value } }))}
                    />
                    <input
                      className="input-field"
                      placeholder="Message"
                      value={form.message}
                      onChange={(e) => setForms((current) => ({ ...current, [admin.id]: { ...form, message: e.target.value } }))}
                    />
                  </div>
                  <button type="button" className="btn-primary mt-4" onClick={() => sendNotification(admin.id)}>
                    <Bell className="h-4 w-4" />
                    Envoyer
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
