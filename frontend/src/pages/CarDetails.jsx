import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Fuel, Gauge, Phone, Send, Tag, Users } from 'lucide-react';
import api from '../services/api';

const initialReservation = {
  client_nom: '',
  client_email: '',
  client_phone: '',
  date_debut: '',
  date_fin: '',
};

export default function CarDetails() {
  const { id } = useParams();
  const [car, setCar] = useState(null);
  const [reservation, setReservation] = useState(initialReservation);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/cars/${id}`).then((res) => setCar(res.data.data));
  }, [id]);

  const submitReservation = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await api.post('/reservations', {
        voiture_id: car.id,
        ...reservation,
      });
      setMessage('Votre demande a ete envoyee a ladministrateur de cette voiture.');
      setReservation(initialReservation);
    } catch (err) {
      setError(err.response?.data?.message || 'Envoi de la demande impossible');
    }
  };

  if (!car) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-slate-500 dark:text-slate-400">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/cars"
        className="btn-ghost btn-sm -ml-2 inline-flex items-center gap-2 text-slate-600 dark:text-slate-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour au catalogue
      </Link>

      <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-lg shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-black/30">
        <div className="grid gap-0 lg:grid-cols-2">
          <div className="relative aspect-[4/3] bg-slate-100 lg:aspect-auto lg:min-h-[420px] dark:bg-slate-800">
            <img
              src={car.image || 'https://via.placeholder.com/700x350?text=Voiture'}
              alt={car.nom}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-10">
            <p className="text-sm font-medium uppercase tracking-wider text-brand-800 dark:text-sky-400">
              {car.marque} · {car.modele}
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{car.nom}</h1>
            {(car.admin_nom || car.admin_email) && (
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Ajoutee par {car.admin_nom || 'Admin'}{car.admin_email ? ` (${car.admin_email})` : ''}
              </p>
            )}
            {car.annee && (
              <p className="mt-1 flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <Calendar className="h-4 w-4" />
                Annee {car.annee}
              </p>
            )}
            <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">{car.description || 'Aucune description.'}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              {car.carburant && (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-sm dark:bg-slate-800">
                  <Fuel className="h-4 w-4 text-brand-800 dark:text-sky-400" />
                  {car.carburant}
                </span>
              )}
              {car.transmission && (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-sm dark:bg-slate-800">
                  <Gauge className="h-4 w-4 text-brand-800 dark:text-sky-400" />
                  {car.transmission}
                </span>
              )}
              {car.places != null && car.places !== '' && (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-sm dark:bg-slate-800">
                  <Users className="h-4 w-4 text-brand-800 dark:text-sky-400" />
                  {car.places} places
                </span>
              )}
              {car.statut && (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-sm capitalize dark:bg-slate-800">
                  <Tag className="h-4 w-4 text-brand-800 dark:text-sky-400" />
                  {car.statut}
                </span>
              )}
            </div>

            <div className="mt-8 border-t border-slate-100 pt-6 dark:border-slate-800">
              <p className="text-sm text-slate-500 dark:text-slate-400">A partir de</p>
              <p className="text-3xl font-bold text-brand-800 dark:text-sky-400">
                {car.prix_jour} <span className="text-lg font-medium text-slate-500">MAD / jour</span>
              </p>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
                Envoyez une demande de reservation. Ladmin vous contactera par email ou telephone pour confirmer.
              </p>
            </div>
          </div>
        </div>
      </div>

      <section className="card-surface space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Demander cette voiture</h2>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Laissez votre nom, votre email ou votre numero, puis les dates souhaitees.
          </p>
        </div>

        {message && <div className="alert-success">{message}</div>}
        {error && <div className="alert-error">{error}</div>}

        <form className="grid gap-5 md:grid-cols-2" onSubmit={submitReservation}>
          <div>
            <label className="label-field" htmlFor="reservation-nom">Nom complet</label>
            <input
              id="reservation-nom"
              className="input-field"
              value={reservation.client_nom}
              onChange={(e) => setReservation({ ...reservation, client_nom: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label-field" htmlFor="reservation-email">Email</label>
            <input
              id="reservation-email"
              type="email"
              className="input-field"
              value={reservation.client_email}
              onChange={(e) => setReservation({ ...reservation, client_email: e.target.value })}
            />
          </div>
          <div>
            <label className="label-field" htmlFor="reservation-phone">
              <span className="inline-flex items-center gap-2">
                <Phone className="h-4 w-4" /> Telephone
              </span>
            </label>
            <input
              id="reservation-phone"
              className="input-field"
              value={reservation.client_phone}
              onChange={(e) => setReservation({ ...reservation, client_phone: e.target.value })}
              placeholder="06..."
            />
          </div>
          <div>
            <label className="label-field" htmlFor="reservation-date-debut">Date debut</label>
            <input
              id="reservation-date-debut"
              type="date"
              className="input-field"
              value={reservation.date_debut}
              onChange={(e) => setReservation({ ...reservation, date_debut: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label-field" htmlFor="reservation-date-fin">Date fin</label>
            <input
              id="reservation-date-fin"
              type="date"
              className="input-field"
              value={reservation.date_fin}
              onChange={(e) => setReservation({ ...reservation, date_fin: e.target.value })}
              required
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              className="btn-primary"
              disabled={car.statut !== 'disponible'}
            >
              <Send className="h-4 w-4" />
              {car.statut === 'disponible' ? 'Envoyer la demande' : 'Voiture non disponible'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
