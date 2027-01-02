import { useEffect, useState } from 'react';
import api from '../services/api';
import CustomerDetails from '../components/CustomerDetails';

export default function ManageUsers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');

    api
      .get('/users', { params: { role: 'customer' } })
      .then(({ data }) => {
        if (!ignore) setCustomers(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.response?.data?.message || 'Could not load customers.');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [reload]);

  const term = search.trim().toLowerCase();
  const filtered = customers.filter((u) =>
    [u.name, u.email, u.phone, u.country].some((value) => value?.toLowerCase().includes(term))
  );

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Manage customers</h1>
          <p className="mt-1 text-slate-600">
            {loading || error ? 'Registered customers' : `${customers.length} registered customers`}
          </p>
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, phone or country"
          aria-label="Search customers"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 sm:w-80"
        />
      </div>

      {loading && <p className="mt-6 text-slate-600">Loading customers...</p>}

      {error && (
        <div className="mt-6 rounded-lg bg-red-50 p-4 text-red-700">
          <p>{error}</p>
          <button type="button" onClick={() => setReload((n) => n + 1)} className="mt-2 font-semibold underline">
            Try again
          </button>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <p className="mt-6 text-slate-600">
          {customers.length === 0 ? 'No customers have registered yet.' : 'No customers match your search.'}
        </p>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Telephone</th>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtered.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{u.name}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">{u.phone || '-'}</td>
                  <td className="px-4 py-3">{u.country || '-'}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-semibold ${
                        u.isActive ? 'bg-green-100 text-green-800' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-4 py-3">
                    <button type="button" onClick={() => setSelectedId(u._id)} className="font-semibold underline">
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedId && <CustomerDetails id={selectedId} onClose={() => setSelectedId(null)} />}
    </section>
  );
}