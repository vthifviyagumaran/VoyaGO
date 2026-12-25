import { useEffect, useRef, useState } from 'react';
import api from '../services/api';

const AMENITIES = [
  ['airConditioned', 'Air conditioned'],
  ['wifi', 'Wi-Fi'],
  ['breakfast', 'Breakfast'],
  ['parking', 'Parking'],
];
const ROOM_TYPES = ['Single', 'Double', 'Family', 'Suite', 'Villa'];

// Images are saved as "/uploads/..." and served by the backend, not by the frontend.
const imageUrl = (path) => new URL(path, new URL(api.defaults.baseURL, window.location.origin)).href;
const price = (value) => `Rs. ${Number(value).toLocaleString('en-LK')}`;

function Status({ value }) {
  const style = value === 'available' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800';
  return (
    <span className={`rounded-full px-2 py-1 text-xs font-medium ${style}`}>
      {value === 'available' ? 'Available' : 'Booked'}
    </span>
  );
}

function HotelDetails({ hotel, onClose }) {
  const ref = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  const amenities = AMENITIES.filter(([key]) => hotel[key]);
  const facts = [
    ['Room type', hotel.roomType],
    ['Max persons', hotel.maxPersons],
    ['Bedrooms', hotel.bedrooms],
    ['Bathrooms', hotel.bathrooms],
  ];

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className="m-auto w-[min(42rem,92vw)] max-h-[90vh] overflow-y-auto rounded-xl p-0 backdrop:bg-black/60"
    >
      {hotel.images?.length > 0 && (
        <img src={imageUrl(hotel.images[active])} alt={hotel.name} className="h-72 w-full object-cover" />
      )}

      <div className="space-y-4 p-5">
        {hotel.images?.length > 1 && (
          <div className="flex gap-2 overflow-x-auto">
            {hotel.images.map((img, i) => (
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

        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">{hotel.name}</h2>
            <p className="text-slate-600">{hotel.location}</p>
          </div>
          <Status value={hotel.status} />
        </div>

        <p className="text-lg font-semibold">{price(hotel.pricePerDay)} per day</p>

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-slate-500">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>

        <div>
          <h3 className="font-semibold">Amenities</h3>
          {amenities.length ? (
            <ul className="mt-1 flex flex-wrap gap-2">
              {amenities.map(([key, label]) => (
                <li key={key} className="rounded bg-slate-100 px-2 py-1 text-sm">{label}</li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-600">No amenities listed.</p>
          )}
        </div>

        {hotel.description && <p className="whitespace-pre-line text-slate-700">{hotel.description}</p>}

        <p>
          Contact:{' '}
          <a href={`tel:${hotel.contactNumber}`} className="font-medium underline">{hotel.contactNumber}</a>
        </p>

        <button type="button" onClick={() => ref.current.close()} className="rounded-lg bg-slate-900 px-4 py-2 text-white">
          Close
        </button>
      </div>
    </dialog>
  );
}

export default function Hotels() {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roomType, setRoomType] = useState('');
  const [selected, setSelected] = useState(null);

  const loadHotels = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/hotels');
      setHotels(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load hotels. Check that the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHotels();
  }, []);

  const term = search.trim().toLowerCase();
  const visible = hotels.filter(
    (h) =>
      (!roomType || h.roomType === roomType) &&
      (!term || `${h.name} ${h.location}`.toLowerCase().includes(term)),
  );

  return (
    <section>
      <h1 className="text-2xl font-bold">Hotels</h1>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or location"
          aria-label="Search hotels"
          className="w-full rounded-lg border border-slate-300 px-3 py-2"
        />
        <select
          value={roomType}
          onChange={(e) => setRoomType(e.target.value)}
          aria-label="Room type"
          className="rounded-lg border border-slate-300 px-3 py-2"
        >
          <option value="">All room types</option>
          {ROOM_TYPES.map((type) => (
            <option key={type}>{type}</option>
          ))}
        </select>
      </div>

      {loading && <p className="mt-6 text-slate-600">Loading hotels...</p>}

      {error && (
        <div className="mt-6 rounded-lg bg-rose-50 p-4 text-rose-800">
          <p>{error}</p>
          <button type="button" onClick={loadHotels} className="mt-2 font-medium underline">Try again</button>
        </div>
      )}

      {!loading && !error && visible.length === 0 && (
        <p className="mt-6 text-slate-600">
          {hotels.length ? 'No hotels match your search.' : 'No hotels have been added yet.'}
        </p>
      )}

      {!loading && !error && (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((hotel) => (
            <article key={hotel._id} className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
              {hotel.images?.[0] && (
                <img src={imageUrl(hotel.images[0])} alt={hotel.name} className="h-48 w-full object-cover" />
              )}
              <div className="flex flex-1 flex-col gap-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold">{hotel.name}</h2>
                  <Status value={hotel.status} />
                </div>
                <p className="text-slate-600">{hotel.location}</p>
                <p className="text-sm text-slate-600">{hotel.roomType} room, up to {hotel.maxPersons} persons</p>
                <p className="font-semibold">{price(hotel.pricePerDay)} per day</p>
                <button
                  type="button"
                  onClick={() => setSelected(hotel)}
                  className="mt-auto rounded-lg bg-slate-900 px-4 py-2 text-white hover:bg-slate-700"
                >
                  View details
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {selected && <HotelDetails hotel={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}