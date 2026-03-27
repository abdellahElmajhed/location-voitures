import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import api from '../../services/api';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);

  const loadNotifications = () => api.get('/notifications').then((res) => setNotifications(res.data.data || []));

  useEffect(() => {
    loadNotifications();
  }, []);

  const markAsRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    loadNotifications();
  };

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Notifications</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">Messages envoyes par le super admin.</p>
      </div>

      {notifications.length === 0 ? (
        <div className="card-surface text-slate-500 dark:text-slate-400">Aucune notification pour le moment.</div>
      ) : (
        <div className="grid gap-4">
          {notifications.map((notification) => (
            <article key={notification.id} className="card-surface">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    <Bell className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="font-semibold text-slate-900 dark:text-white">{notification.title}</h2>
                    <p className="mt-1 text-slate-600 dark:text-slate-400">{notification.message}</p>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{notification.date_creation}</p>
                  </div>
                </div>
                {!Number(notification.is_read) && (
                  <button type="button" className="btn-secondary btn-sm" onClick={() => markAsRead(notification.id)}>
                    Marquer comme lue
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
