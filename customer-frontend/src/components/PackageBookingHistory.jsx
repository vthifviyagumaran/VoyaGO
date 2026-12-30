import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const price = (value) => `Rs. ${Number(value).toLocaleString('en-LK')}`;
const date = (value) => new Date(value).toLocaleDateString('en-LK');
const colors = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-green-100 text-green-800',
  cancelled: 'bg-rose-100 text-rose-800',
};

export default function PackageBookingHistory() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/package-bookings/my')
      .then(({ data }) => setBookings(data))
      .catch((err) => setError(err.response?.data?.message || 'Could not load your bookings.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-slate-600">Loading bookings...</p>;
  if (error) return <p role="alert" className="text-rose-800">{error}</p>;
  if (bookings.length === 0) {
    return (
      <p className="text-slate-600">
        No package bookings yet. <Link to="/packages" className="underline">Browse packages</Link>
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {bookings.map((b) => (
        <li key={b._id} className="rounded-lg border border-slate-200 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-semibold">{b.package?.title || 'Package no longer available'}</p>
              <p className="text-sm text-slate-600">{b.package?.destinations}</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${colors[b.status]}`}>
              {b.status}
            </span>
          </div>
          <p className="mt-2 text-sm text-slate-600">
            Travel date: {date(b.travelDate)} · Persons: {b.persons}
          </p>
          <p className="text-sm text-slate-600">Booked on: {date(b.createdAt)}</p>
          <p className="mt-1 font-semibold">{price(b.totalPrice)}</p>
          {b.package && (
            <Link to={`/packages/${b.package._id}`} className="text-sm underline">View package</Link>
          )}
        </li>
      ))}
    </ul>
  );
}