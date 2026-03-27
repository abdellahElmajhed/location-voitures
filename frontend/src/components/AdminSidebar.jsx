import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Car,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  PlusCircle,
  Shield,
  X,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';

const itemClass = ({ isActive }) =>
  cn(
    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
    isActive
      ? 'bg-brand-800 text-white shadow-md shadow-brand-900/25 dark:bg-brand-600'
      : 'text-slate-600 hover:bg-slate-100 hover:text-brand-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
  );

export default function AdminSidebar() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();

  const items = user?.role === 'super_admin'
    ? [
        { to: '/admin/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
        { to: '/admin/admins', label: 'Suivi admins', icon: Shield },
      ]
    : [
        { to: '/admin/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
        { to: '/admin/cars', label: 'Mes voitures', icon: Car },
        { to: '/admin/add-car', label: 'Ajouter une voiture', icon: PlusCircle },
        { to: '/admin/stats', label: 'Statistiques', icon: BarChart3 },
        { to: '/admin/notifications', label: 'Notifications', icon: Bell },
      ];

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => {
      if (mq.matches) setOpen(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const close = () => setOpen(false);

  return (
    <>
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90 lg:hidden">
        <span className="text-sm font-semibold text-slate-900 dark:text-white">Espace admin</span>
        <button
          type="button"
          className="btn-ghost rounded-xl p-2"
          aria-label="Ouvrir le menu"
          onClick={() => setOpen(true)}
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {open && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm transition-opacity duration-200 lg:hidden"
          aria-label="Fermer le menu"
          onClick={close}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-72 shrink-0 flex-col border-r border-slate-200 bg-white shadow-xl transition-transform duration-300 ease-out dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/40 lg:sticky lg:top-0 lg:z-0 lg:h-screen lg:translate-x-0 lg:overflow-y-auto lg:shadow-none',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-800 text-white dark:bg-brand-700">
              <PanelLeftClose className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {user?.role === 'super_admin' ? 'Super admin' : 'Admin'}
              </p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">LocationTadla</p>
            </div>
          </div>
          <button
            type="button"
            className="btn-ghost rounded-lg p-2 lg:hidden"
            aria-label="Fermer"
            onClick={close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 p-4">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={itemClass} onClick={close}>
              <Icon className="h-5 w-5 shrink-0 opacity-90" aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-100 p-4 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-500">
            {user?.role === 'super_admin'
              ? 'Suivi global des admins, blocage et notifications.'
              : 'Gestion de vos voitures et lecture des notifications.'}
          </p>
        </div>
      </aside>
    </>
  );
}
