import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

// Images are saved as "/uploads/..." and served by the backend, not by the frontend.
const imageUrl = (path) => new URL(path, new URL(api.defaults.baseURL, window.location.origin)).href;
const price = (value) => `Rs. ${Number(value).toLocaleString('en-LK')}`;

export default function Packages() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPackages = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/packages');
      setPackages(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load packages. Check that the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPackages();
  }, []);

  const visible = packages.filter((p) => p.status === 'available');

  return (
    <section>
      <h1 className="text-2xl font-bold">Packages</h1>
      <p className="mt-2 text-slate-600">Explore our tour packages.</p>

      {loading && <p className="mt-6 text-slate-600">Loading packages...</p>}

      {error && (
        <div className="mt-6 rounded-lg bg-rose-50 p-4 text-rose-800">
          <p>{error}</p>
          <button type="button" onClick={loadPackages} className="mt-2 font-medium underline">Try again</button>
        </div>
      )}

      {!loading && !error && visible.length === 0 && (
        <p className="mt-6 text-slate-600">No packages available.</p>
      )}

      {!loading && !error && (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((pkg) => (
            <article key={pkg._id} className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
              {pkg.images?.[0] && (
                <img src={imageUrl(pkg.images[0])} alt={pkg.title} className="h-48 w-full object-cover" />
              )}
              <div className="flex flex-1 flex-col gap-2 p-4">
                <p className="text-sm font-medium text-slate-500">{pkg.category}</p>
                <h2 className="text-lg font-semibold">{pkg.title}</h2>
                <p className="text-slate-600">{pkg.destinations}</p>
                <p className="text-sm text-slate-600">
                  {pkg.durationDays} days / {pkg.durationNights} nights
                </p>
                <p className="font-semibold">{price(pkg.price)} per person</p>
                <Link
                  to={`/packages/${pkg._id}`}
                  className="mt-auto rounded-lg bg-slate-900 px-4 py-2 text-center text-white hover:bg-slate-700"
                >
                  View details
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}