import { useEffect, useState } from 'react';
import api from '../services/api';

// Images are saved as "/uploads/..." and served by the backend, not by the frontend.
const imageUrl = (path) => new URL(path, new URL(api.defaults.baseURL, window.location.origin)).href;
const price = (value) => `Rs. ${Number(value || 0).toLocaleString('en-LK')}`;

export default function CarRental() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);

  const loadCars = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/cars');
      setCars(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load cars. Check that the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCars();
  }, []);

  // Customers should not see cars under maintenance
  const visible = cars.filter((c) => c.status !== 'maintenance');

  return (
    <section>
      <h1 className="text-2xl font-bold">Car rental</h1>
      <p className="mt-2 text-slate-600">Choose a car for your trip.</p>

      {loading && <p className="mt-6 text-slate-600">Loading cars...</p>}

      {error && (
        <div className="mt-6 rounded-lg bg-rose-50 p-4 text-rose-800">
          <p>{error}</p>
          <button type="button" onClick={loadCars} className="mt-2 font-medium underline">Try again</button>
        </div>
      )}

      {!loading && !error && visible.length === 0 && (
        <p className="mt-6 text-slate-600">No cars available.</p>
      )}

      {!loading && !error && (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((car) => (
            <article key={car._id} className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
              {car.images?.[0] && (
                <img src={imageUrl(car.images[0])} alt={`${car.brand} ${car.model}`} className="h-48 w-full object-cover" />
              )}
              <div className="flex flex-1 flex-col gap-2 p-4">
                <h2 className="text-lg font-semibold">{car.brand} {car.model} ({car.year})</h2>
                <p className="text-slate-600">{car.location}</p>
                <p className="text-sm text-slate-600">{car.type} • {car.transmission} • {car.fuelType}</p>
                <p className="text-sm text-slate-600">
                  {car.seats} seats • {car.luggage} bags • {car.airConditioned ? 'A/C' : 'Non A/C'}
                </p>
                <p className="text-sm text-slate-600">
                  {car.kmPerDay ? `${car.kmPerDay} km/day, ${price(car.extraKmCharge)} per extra km` : 'Unlimited km'}
                </p>
                <p className="font-semibold">{price(car.pricePerDay)} per day</p>
                <button
                  type="button"
                  onClick={() => setSelected(car)}
                  disabled={car.status !== 'available'}
                  className="mt-auto rounded-lg bg-slate-900 px-4 py-2 text-white hover:bg-slate-700 disabled:bg-slate-400"
                >
                  {car.status === 'available' ? 'Book' : 'Not available'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {selected && <BookingModal car={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}

function BookingModal({ car, onClose }) {
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [withDriver, setWithDriver] = useState(false);

  const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
  const days = start && end && end >= start
    ? Math.max(1, Math.round((new Date(end) - new Date(start)) / 86400000))
    : 0;
  const validDays = days >= car.minDays && days <= car.maxDays;
  const total = days * (car.pricePerDay + (withDriver ? car.driverChargePerDay : 0));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-full w-full max-w-md overflow-y-auto rounded-xl bg-white p-6">
        <h2 className="text-xl font-bold">{car.brand} {car.model}</h2>
        {car.description && <p className="mt-2 text-sm text-slate-600">{car.description}</p>}

        <label className="mt-4 block text-sm">
          Pickup date
          <input type="date" min={today} value={start} onChange={(e) => setStart(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" />
        </label>
        <label className="mt-3 block text-sm">
          Return date
          <input type="date" min={start || today} value={end} onChange={(e) => setEnd(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" />
        </label>

        {car.driverAvailable && (
          <label className="mt-3 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={withDriver} onChange={(e) => setWithDriver(e.target.checked)} />
            With driver (+{price(car.driverChargePerDay)} per day)
          </label>
        )}

        {days > 0 && !validDays && (
          <p className="mt-3 text-sm text-rose-800">Booking must be {car.minDays} to {car.maxDays} days.</p>
        )}
        {validDays && (
          <p className="mt-3 font-semibold">
            {days} day(s): {price(total)} + deposit {price(car.deposit)}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2">
            Close
          </button>
          <button type="button" disabled className="rounded-lg bg-slate-400 px-4 py-2 text-white">
            Confirm booking (coming soon)
          </button>
        </div>
      </div>
    </div>
  );
}