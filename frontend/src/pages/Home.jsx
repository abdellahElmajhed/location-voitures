import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Sparkles, Wallet } from 'lucide-react';

export default function Home() {
  const features = [
    {
      title: 'Flotte premium',
      text: 'Véhicules récents, entretenus et prêts à rouler.',
      icon: Sparkles,
      accent: 'from-sky-500/10 to-brand-800/10',
    },
    {
      title: 'Prix clairs',
      text: 'Tarifs transparents, sans frais cachés.',
      icon: Wallet,
      accent: 'from-emerald-500/10 to-brand-800/10',
    },
    {
      title: 'Support réactif',
      text: 'Assistance rapide pour vos réservations.',
      icon: ShieldCheck,
      accent: 'from-violet-500/10 to-brand-800/10',
    },
  ];

  return (
    <div className="space-y-16">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600 px-6 py-16 text-white shadow-xl shadow-brand-900/25 sm:px-10 lg:px-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 h-56 w-56 rounded-full bg-sky-400/20 blur-3xl" />
        <div className="relative max-w-2xl animate-fade-in">
          <p className="mb-3 text-sm font-medium uppercase tracking-widest text-sky-200/90">Location de voitures</p>
          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">LocationTadla</h1>
          <p className="mt-4 text-lg text-slate-100/90">
            Louez votre voiture idéale en quelques clics. Une expérience fluide, professionnelle et pensée pour vous.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/cars"
              className="btn-primary inline-flex items-center gap-2 bg-white !text-brand-900 shadow-lg hover:!bg-slate-100 dark:bg-white dark:hover:!bg-slate-100"
            >
              Réserver maintenant
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/about" className="btn-secondary !border-white/30 !bg-white/10 !text-white hover:!bg-white/20">
              En savoir plus
            </Link>
          </div>
        </div>
      </section>

      <section className="animate-fade-in-delay">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Pourquoi nous choisir ?</h2>
          <p className="mt-2 text-slate-600 dark:text-slate-400">Parce que je suis stagiaire à l'ISTA Kasba Tadla</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ title, text, icon: Icon, accent }) => (
            <article
              key={title}
              className="card-surface-hover group relative overflow-hidden p-6"
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${accent} opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:opacity-30 dark:group-hover:opacity-50`}
              />
              <div className="relative">
                <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-800 text-white shadow-md dark:bg-brand-700">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
