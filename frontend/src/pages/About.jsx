import { Target, Users } from 'lucide-react';

export default function About() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">À propos</h1>
        <p className="mt-3 text-lg text-slate-600 dark:text-slate-400">
          LocationTadla simplifie la location automobile au Maroc.
        </p>
      </div>
      <div className="card-surface space-y-4">
        <p className="leading-relaxed text-slate-700 dark:text-slate-300">
          LocationTadla est une plateforme moderne, fiable et rapide pour louer un véhicule adapté à vos besoins.
          Notre mission est d’offrir une expérience claire, professionnelle et sans friction, du choix du véhicule à la
          prise en charge.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <Target className="mb-2 h-8 w-8 text-brand-800 dark:text-sky-400" />
            <h2 className="font-semibold text-slate-900 dark:text-white">Notre vision</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Des processus simples et une flotte de qualité.</p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <Users className="mb-2 h-8 w-8 text-brand-800 dark:text-sky-400" />
            <h2 className="font-semibold text-slate-900 dark:text-white">Vous d’abord</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Support réactif et transparence des tarifs.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
