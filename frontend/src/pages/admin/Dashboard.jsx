import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Bell, Car, CheckCircle2, Mail, Phone, ShieldAlert, Users, XCircle } from 'lucide-react';
import api from '../../services/api';
import { cn } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';

const adminStatConfig = [
  { key: 'total_voitures', label: 'Total vehicules', icon: Car, className: 'from-sky-500 to-brand-800' },
  { key: 'disponibles', label: 'Disponibles', icon: Car, className: 'from-emerald-500 to-emerald-700' },
  { key: 'reservations_en_attente', label: 'Reservations en attente', icon: Bell, className: 'from-amber-500 to-orange-600' },
  { key: 'notifications_non_lues', label: 'Notifications', icon: Bell, className: 'from-violet-500 to-purple-700' },
];

const superStatConfig = [
  { key: 'total_admins', label: 'Admins', icon: Users, className: 'from-sky-500 to-brand-800' },
  { key: 'admins_actifs', label: 'Admins actifs', icon: Users, className: 'from-emerald-500 to-emerald-700' },
  { key: 'admins_bloques', label: 'Admins bloques', icon: ShieldAlert, className: 'from-rose-500 to-red-700' },
  { key: 'notifications_envoyees', label: 'Notifications envoyees', icon: Bell, className: 'from-violet-500 to-purple-700' },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [admins, setAdmins] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const { user } = useAuth();

  const loadDashboard = async () => {
    const statsRes = await api.get('/stats');
    setStats(statsRes.data.data);

    if (user?.role === 'super_admin') {
      const adminsRes = await api.get('/admins');
      setAdmins(adminsRes.data.data || []);
      return;
    }

    const reservationsRes = await api.get('/reservations');
    setReservations(reservationsRes.data.data || []);
  };

  useEffect(() => {
    loadDashboard();
  }, [user?.role]);

  const updateReservationStatus = async (reservationId, status) => {
    setError('');
    setMessage('');
    try {
      const res = await api.put(`/reservations/${reservationId}/status`, { status });
      setMessage(res.data.message);
      loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || 'Mise a jour impossible');
    }
  };

  if (!stats) {
    return (
      <div className="flex min-h-[200px] items-center justify-center text-slate-500 dark:text-slate-400">
        Chargement des statistiques...
      </div>
    );
  }

  if (user?.role === 'super_admin') {
    const chartData = admins.map((admin) => ({
      name: admin.nom,
      voitures: Number(admin.total_voitures || 0),
    }));

    return (
      <section className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">Supervision du site</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Vue manager: statistiques des admins, blocage des comptes et notifications.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {superStatConfig.map(({ key, label, icon: Icon, className }) => (
            <article
              key={key}
              className={cn(
                'relative overflow-hidden rounded-2xl p-5 text-white shadow-lg transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-xl',
                `bg-gradient-to-br ${className}`
              )}
            >
              <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-white/10 blur-2xl" />
              <Icon className="relative h-8 w-8 opacity-90" />
              <p className="relative mt-3 text-sm font-medium text-white/90">{label}</p>
              <p className="relative mt-1 text-3xl font-bold">{stats[key] ?? '-'}</p>
            </article>
          ))}
        </div>

        <div className="card-surface">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Vehicules par admin</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Comparaison rapide des comptes admin</p>
            </div>
            <Link to="/admin/admins" className="btn-secondary btn-sm">
              Gerer les admins
            </Link>
          </div>
          <div className="mt-6 h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} className="fill-slate-500" />
                <YAxis tick={{ fontSize: 12 }} className="fill-slate-500" allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="voitures" fill="#1a3d66" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    );
  }

  const chartData = [
    { name: 'Total', value: Number(stats.total_voitures) },
    { name: 'Dispo.', value: Number(stats.disponibles) },
    { name: 'Attente', value: Number(stats.reservations_en_attente) },
    { name: 'Notif.', value: Number(stats.notifications_non_lues) },
  ];

  const actionableReservations = reservations.filter((reservation) =>
    reservation.statut === 'en_attente' || reservation.statut === 'validee'
  );

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">Tableau de bord</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">Demandes clients, notifications et gestion de votre flotte.</p>
        </div>
        <Link to="/admin/add-car" className="btn-primary inline-flex items-center gap-2 self-start">
          <Car className="h-4 w-4" />
          Ajouter une voiture
        </Link>
      </div>

      {message && <div className="alert-success">{message}</div>}
      {error && <div className="alert-error">{error}</div>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {adminStatConfig.map(({ key, label, icon: Icon, className }) => (
          <article
            key={key}
            className={cn(
              'relative overflow-hidden rounded-2xl p-5 text-white shadow-lg transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-xl',
              `bg-gradient-to-br ${className}`
            )}
          >
            <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-white/10 blur-2xl" />
            <Icon className="relative h-8 w-8 opacity-90" />
            <p className="relative mt-3 text-sm font-medium text-white/90">{label}</p>
            <p className="relative mt-1 text-3xl font-bold">{stats[key] ?? '-'}</p>
          </article>
        ))}
      </div>

      <div className="grid gap-8 xl:grid-cols-[1.1fr,0.9fr]">
        <div className="card-surface">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Repartition</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Graphique de votre flotte et des demandes en attente</p>
          <div className="mt-6 h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} className="fill-slate-500" />
                <YAxis tick={{ fontSize: 12 }} className="fill-slate-500" allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#1a3d66" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Reservations clients</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Confirmez, contactez le client ou annulez une reservation deja validee.</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {actionableReservations.length} reservation{actionableReservations.length > 1 ? 's' : ''}
            </span>
          </div>

          <div className="mt-5 space-y-4">
            {actionableReservations.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">Aucune reservation active pour le moment.</p>
            ) : (
              actionableReservations.map((reservation) => (
                <article key={reservation.id} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-white">{reservation.voiture_nom}</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {reservation.marque} · {reservation.modele}
                      </p>
                      <p className="mt-3 text-sm text-slate-700 dark:text-slate-300">
                        Client: <span className="font-medium">{reservation.client_nom}</span>
                      </p>
                      <div className="mt-2 flex flex-wrap gap-3 text-sm text-slate-600 dark:text-slate-400">
                        {reservation.client_email && (
                          <a href={`mailto:${reservation.client_email}`} className="inline-flex items-center gap-1 hover:text-brand-800 dark:hover:text-sky-400">
                            <Mail className="h-4 w-4" />
                            {reservation.client_email}
                          </a>
                        )}
                        {reservation.client_phone && (
                          <a href={`tel:${reservation.client_phone}`} className="inline-flex items-center gap-1 hover:text-brand-800 dark:hover:text-sky-400">
                            <Phone className="h-4 w-4" />
                            {reservation.client_phone}
                          </a>
                        )}
                      </div>
                      <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
                        Du {reservation.date_debut} au {reservation.date_fin}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-brand-800 dark:text-sky-400">
                        Montant estime: {reservation.montant} MAD
                      </p>
                      <span
                        className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          reservation.statut === 'validee'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
                        }`}
                      >
                        {reservation.statut === 'validee' ? 'Confirmee' : 'En attente'}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {reservation.statut === 'en_attente' && (
                        <button
                          type="button"
                          className="btn-primary btn-sm"
                          onClick={() => updateReservationStatus(reservation.id, 'validee')}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Confirmer
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn-danger btn-sm"
                        onClick={() => updateReservationStatus(reservation.id, 'annulee')}
                      >
                        <XCircle className="h-4 w-4" />
                        Annuler
                      </button>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
