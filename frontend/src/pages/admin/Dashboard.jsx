import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Car, PlusCircle, TrendingUp, Users } from 'lucide-react';
import api from '../../services/api';
import { cn } from '../../lib/utils';

const statConfig = [
  { key: 'total_voitures', label: 'Total véhicules', icon: Car, className: 'from-sky-500 to-brand-800' },
  { key: 'disponibles', label: 'Disponibles', icon: TrendingUp, className: 'from-emerald-500 to-emerald-700' },
  { key: 'louees', label: 'Louées', icon: Car, className: 'from-amber-500 to-orange-600' },
  { key: 'total_admins', label: 'Admins', icon: Users, className: 'from-violet-500 to-purple-700' },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/stats').then((res) => setStats(res.data.data));
  }, []);

  if (!stats) {
    return (
      <div className="flex min-h-[200px] items-center justify-center text-slate-500 dark:text-slate-400">
        Chargement des statistiques…
      </div>
    );
  }

  const chartData = [
    { name: 'Total', value: Number(stats.total_voitures) },
    { name: 'Dispo.', value: Number(stats.disponibles) },
    { name: 'Louées', value: Number(stats.louees) },
    { name: 'Admins', value: Number(stats.total_admins) },
  ];

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">Tableau de bord</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">Vue d’ensemble de votre activité LocationTadla</p>
        </div>
        <Link to="/admin/add-car" className="btn-primary inline-flex items-center gap-2 self-start">
          <PlusCircle className="h-4 w-4" />
          Ajouter une voiture
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statConfig.map(({ key, label, icon: Icon, className }) => (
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
            <p className="relative mt-1 text-3xl font-bold">{stats[key] ?? '—'}</p>
          </article>
        ))}
      </div>

      <div className="card-surface">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Répartition</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">Graphique des indicateurs clés</p>
        <div className="mt-6 h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} className="fill-slate-500" />
              <YAxis tick={{ fontSize: 12 }} className="fill-slate-500" allowDecimals={false} />
              <Tooltip
                cursor={{ fill: 'rgba(148, 163, 184, 0.12)' }}
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid rgb(226 232 240)',
                  boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.08)',
                }}
                labelStyle={{ fontWeight: 600 }}
              />
              <Bar dataKey="value" fill="#1a3d66" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
