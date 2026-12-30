import { useEffect, useState } from 'react';
import api from '../services/api';

const price = (value) => `Rs. ${Number(value).toLocaleString('en-LK')}`;
const date = (value) => new Date(value).toLocaleDateString('en-LK');
const statuses = ['pending', 'confirmed', 'cancelled'];

export default function PackageBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [savingId, setSavingId] = useState('');

  useEffect(() => {
    api.get('/package-bookings')
      .then(({ data }) => setBookings(data))
      .catch((err) => setError(err.response?.data?.message || 'Could not load bookings.'))
      .finally(() => setLoading(false));
  }, []);

  const changeStatus = async (id, status) => {
    setSavingId(id);
    setError('');
    try {
      await api.patch(`/package-bookings/${id}`, { status });
      setBookings((list) => list.map((b) => (b._id === id ? { ...b, status } : b)));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update the booking.');
    } finally {
      setSavingId('');
    }
  };

  const visible = filter === 'all' ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <section>
      <h1 className="text-2xl font-bold">Package Bookings</h1>

      <select
        aria-label="Filter by status"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="mt-4 rounded-lg border border-slate-300 bg-white px-3 py-2 capitalize"
      >
        {['all', ...statuses].map((s) => <option key={s} value={s}>{s}</option>)}
      </select>

      {error && <p role="alert" className="mt-4 text-rose-800">{error}</p>}
      {loading && <p className="mt-4 text-slate-600">Loading bookings...</p>}
      {!loading && !error && visible.length === 0 && <p className="mt-4 text-slate-600">No bookings found.</p>}

      {visible.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100">
              <tr>
                {['Customer', 'Phone', 'Package', 'Travel date', 'Persons', 'Total', 'Booked on', 'Status'].map((h) => (
                  <th key={h} className="whitespace-nowrap p-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((b) => (
                <tr key={b._id} className="border-t border-slate-200">
                  <td className="p-3">
                    <p className="font-medium">{b.user?.name || 'Deleted user'}</p>
                    <p className="text-slate-500">{b.user?.email}</p>
                  </td>
                  <td className="p-3">{b.phone}</td>
                  <td className="p-3">{b.package?.title || 'Deleted package'}</td>
                  <td className="p-3">{date(b.travelDate)}</td>
                  <td className="p-3">{b.persons}</td>
                  <td className="whitespace-nowrap p-3">{price(b.totalPrice)}</td>
                  <td className="p-3">{date(b.createdAt)}</td>
                  <td className="p-3">
                    <select
                      aria-label="Booking status"
                      value={b.status}
                      disabled={savingId === b._id}
                      onChange={(e) => changeStatus(b._id, e.target.value)}
                      className="rounded border border-slate-300 bg-white p-1 capitalize"
                    >
                      {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}