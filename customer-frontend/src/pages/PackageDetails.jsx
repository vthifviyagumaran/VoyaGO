import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

// Images are saved as "/uploads/..." and served by the backend, not by the frontend.
const imageUrl = (path) => new URL(path, new URL(api.defaults.baseURL, window.location.origin)).href;
const price = (value) => `Rs. ${Number(value).toLocaleString('en-LK')}`;
const inputClass = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2';

export default function PackageDetails() {
  const { id } = useParams();
  // key resets the page state when the package changes
  return <Details key={id} id={id} />;
}

function Details({ id }) {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [pkg, setPkg] = useState(null);
  const [error, setError] = useState('');
  const [active, setActive] = useState(0);
  const [persons, setPersons] = useState(1);
  const [travelDate, setTravelDate] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const loadPackage = async () => {
      try {
        const { data } = await api.get(`/packages/${id}`);
        setPkg(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load the package.');
      }
    };
    loadPackage();
  }, [id]);

  if (error) {
    return (
      <section>
        <p className="text-rose-800">{error}</p>
        <Link to="/packages" className="font-medium underline">Back to packages</Link>
      </section>
    );
  }
  if (!pkg) return <p className="text-slate-600">Loading package...</p>;

  const facts = [
    ['Duration', `${pkg.durationDays} days / ${pkg.durationNights} nights`],
    ['Start location', pkg.startLocation],
    ['Transport', pkg.transport],
    ['Meals', pkg.meals],
    ['Max persons', pkg.maxPersons],
  ];
  const validPersons = Number.isInteger(persons) && persons >= 1 && persons <= pkg.maxPersons;
  const available = pkg.status === 'available';

  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = tomorrowDate.toLocaleDateString('en-CA');

  const book = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login', { state: { from: location.pathname } });

    setSaving(true);
    setBookingError('');
    setSuccess('');
    try {
      await api.post('/package-bookings', { packageId: id, persons, travelDate, phone });
      setSuccess('Booking sent. We will confirm it soon.');
      setTravelDate('');
      setPhone('');
    } catch (err) {
      setBookingError(err.response?.data?.message || 'Could not book the package.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <Link to="/packages" className="font-medium underline">← Back to packages</Link>

      <p className="mt-4 text-sm font-medium text-slate-500">{pkg.category}</p>
      <h1 className="text-2xl font-bold">{pkg.title}</h1>
      <p className="text-slate-600">{pkg.destinations}</p>

      <div className="mt-4 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {pkg.images?.length > 0 && (
            <img src={imageUrl(pkg.images[active])} alt={pkg.title} className="h-80 w-full rounded-xl object-cover" />
          )}
          {pkg.images?.length > 1 && (
            <div className="mt-2 flex gap-2 overflow-x-auto p-1">
              {pkg.images.map((img, i) => (
                <button key={img} type="button" onClick={() => setActive(i)} aria-label={`Show image ${i + 1}`}>
                  <img
                    src={imageUrl(img)}
                    alt=""
                    className={`h-16 w-20 rounded object-cover ${i === active ? 'ring-2 ring-slate-900' : 'opacity-60'}`}
                  />
                </button>
              ))}
            </div>
          )}

          <TextBlock title="About this package" value={pkg.description} />
          <TextBlock title="Itinerary" value={pkg.itinerary} />
          <TextBlock title="Included" value={pkg.included} />
          <TextBlock title="Excluded" value={pkg.excluded} />
        </div>

        <aside className="h-fit rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-lg font-semibold">{price(pkg.price)} per person</p>

          <dl className="mt-4 space-y-2 text-sm">
            {facts.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4">
                <dt className="text-slate-500">{label}</dt>
                <dd className="text-right font-medium">{value}</dd>
              </div>
            ))}
          </dl>

          <form onSubmit={book}>
            <label className="mt-4 block text-sm">
              Number of persons
              <input
                required
                type="number"
                min="1"
                max={pkg.maxPersons}
                value={persons || ''}
                onChange={(e) => setPersons(Number(e.target.value))}
                className={inputClass}
              />
            </label>

            {user && (
              <>
                <label className="mt-3 block text-sm">
                  Travel date
                  <input
                    required
                    type="date"
                    min={tomorrow}
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className={inputClass}
                  />
                </label>
                <label className="mt-3 block text-sm">
                  Phone number
                  <input
                    required
                    type="tel"
                    pattern="\+?[0-9]{9,15}"
                    placeholder="0771234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={inputClass}
                  />
                </label>
              </>
            )}

            {validPersons ? (
              <p className="mt-3 font-semibold">Total: {price(pkg.price * persons)}</p>
            ) : (
              <p className="mt-3 text-sm text-rose-800">Enter 1 to {pkg.maxPersons} persons.</p>
            )}

            {bookingError && <p role="alert" className="mt-3 text-sm text-rose-800">{bookingError}</p>}
            {success && <p role="status" className="mt-3 text-sm text-green-700">{success}</p>}

            <button
              type="submit"
              disabled={!available || !validPersons || saving || authLoading}
              className="mt-4 w-full rounded-lg bg-slate-900 px-4 py-2 text-white disabled:bg-slate-400"
            >
              {!available ? 'Not available' : saving ? 'Booking...' : 'Book package'}
            </button>
          </form>
        </aside>
      </div>
    </section>
  );
}

function TextBlock({ title, value }) {
  if (!value) return null;
  return (
    <div className="mt-6">
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mt-2 whitespace-pre-line text-slate-700">{value}</p>
    </div>
  );
}