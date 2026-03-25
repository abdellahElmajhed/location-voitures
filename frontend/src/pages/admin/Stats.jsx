import { useEffect, useState } from 'react';
import api from '../../services/api';
import { cn } from '../../lib/utils';

const gradients = [
  'from-sky-500 to-brand-800',
  'from-emerald-500 to-teal-700',
  'from-amber-500 to-orange-600',
  'from-violet-500 to-purple-700',
  'from-rose-500 to-pink-600',
  'from-slate-600 to-slate-800',
  'from-cyan-500 to-blue-700',
];

function formatLabel(key) {
  return key.replaceAll('_', ' ');
}

export default function Stats() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/stats').then((res) => setStats(res.data.data));
  }, []);

  if (!stats) {
    return (
      <div className="flex min-h-[200px] items-center justify-center text-slate-500 dark:text-slate-400">
        Chargement…
      </div>
    );
  }

  const entries = Object.entries(stats);

  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Statistiques détaillées</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">Indicateurs agrégés depuis la base de données</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map(([key, value], i) => (
          <article
            key={key}
            className={cn(
              'relative overflow-hidden rounded-2xl p-5 text-white shadow-md transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-lg',
              `bg-gradient-to-br ${gradients[i % gradients.length]}`
            )}
          >
            <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/15 blur-xl" />
            <h2 className="relative text-sm font-medium capitalize text-white/90">{formatLabel(key)}</h2>
            <p className="relative mt-2 text-2xl font-bold tabular-nums">{String(value)}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
