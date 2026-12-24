import { useEffect, useState } from 'react';
import { Eye, Pencil, Trash2, Plus, X } from 'lucide-react';
import api from '../services/api';

const SERVER = new URL(api.defaults.baseURL).origin;
const EMPTY = {
  brand: '', model: '', registrationNumber: '', year: new Date().getFullYear(), type: 'Sedan',
  transmission: 'Automatic', fuelType: 'Petrol', seats: 5, luggage: 2, airConditioned: true,
  pricePerDay: '', deposit: 0, kmPerDay: 100, extraKmCharge: 0, driverAvailable: false,
  driverChargePerDay: 0, minDays: 1, maxDays: 30, location: '', status: 'available', description: '',
};

// [field name, label, type or list of options]
const INPUTS = [
  ['brand', 'Brand', 'text'], ['model', 'Model', 'text'], ['registrationNumber', 'Registration number', 'text'],
  ['year', 'Year', 'number'], ['type', 'Car type', ['Hatchback', 'Sedan', 'SUV', 'Van', 'Luxury']],
  ['transmission', 'Transmission', ['Automatic', 'Manual']],
  ['fuelType', 'Fuel type', ['Petrol', 'Diesel', 'Hybrid', 'Electric']],
  ['seats', 'Seats', 'number'], ['luggage', 'Luggage bags', 'number'],
  ['pricePerDay', 'Price per day (LKR)', 'number'], ['deposit', 'Refundable deposit (LKR)', 'number'],
  ['minDays', 'Minimum rental days', 'number'], ['maxDays', 'Maximum rental days', 'number'],
  ['kmPerDay', 'Km per day (0 = unlimited)', 'number'], ['extraKmCharge', 'Extra km charge (LKR)', 'number'],
  ['driverChargePerDay', 'Driver charge per day (LKR)', 'number'], ['location', 'Pickup location', 'text'],
  ['status', 'Status', ['available', 'rented', 'maintenance']],
];

const field = 'mt-1 w-full rounded border border-slate-300 bg-white p-2';
const money = (n) => `LKR ${Number(n).toLocaleString('en-LK')}`;
const message = (err) => err.response?.data?.message || err.message;

export default function ManageCars() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(null); // null = form closed
  const [files, setFiles] = useState([]);
  const [viewing, setViewing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => api.get('/cars')
    .then(({ data }) => setCars(data))
    .catch((err) => setError(message(err)))
    .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const open = (car) => {
    setError('');
    setViewing(null);
    setFiles([]);
    setForm(car ? { ...EMPTY, ...car, images: car.images || [] } : { ...EMPTY, images: [] });
  };

  const change = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const save = async (e) => {
    e.preventDefault();
    const count = form.images.length + files.length;
    if (count < 1 || count > 5) return setError('Add 1 to 5 car images');
    setSaving(true);
    setError('');
    const data = new FormData();
    Object.keys(EMPTY).forEach((key) => data.append(key, form[key] ?? ''));
    files.forEach((file) => data.append('images', file));
    if (form._id) data.append('keepImages', JSON.stringify(form.images));
    try {
      await api[form._id ? 'put' : 'post'](form._id ? `/cars/${form._id}` : '/cars', data, { timeout: 60000 });
      setForm(null);
      await load();
    } catch (err) {
      setError(message(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (car) => {
    if (!window.confirm(`Delete ${car.brand} ${car.model} (${car.registrationNumber})?`)) return;
    try {
      await api.delete(`/cars/${car._id}`);
      await load();
    } catch (err) {
      setError(message(err));
    }
  };

  const shown = cars.filter((c) => `${c.brand} ${c.model} ${c.registrationNumber}`.toLowerCase().includes(search.toLowerCase()));

  if (form) {
    return (
      <form onSubmit={save} className="max-w-3xl space-y-4">
        <h1 className="text-2xl font-bold">{form._id ? 'Edit car' : 'Add car'}</h1>
        <div className="grid gap-3 sm:grid-cols-2">
          {INPUTS.map(([name, label, type]) => (
            <label key={name} className="text-sm">
              {label}
              {Array.isArray(type) ? (
                <select name={name} value={form[name]} onChange={change} className={field}>
                  {type.map((o) => <option key={o}>{o}</option>)}
                </select>
              ) : (
                <input name={name} type={type} min={type === 'number' ? 0 : undefined} required value={form[name]} onChange={change} className={field} />
              )}
            </label>
          ))}
        </div>
        <div className="flex gap-6 text-sm">
          <label><input type="checkbox" name="airConditioned" checked={form.airConditioned} onChange={change} /> Air conditioned</label>
          <label><input type="checkbox" name="driverAvailable" checked={form.driverAvailable} onChange={change} /> Driver available</label>
        </div>
        <label className="block text-sm">
          Description
          <textarea name="description" rows="3" maxLength="1000" value={form.description} onChange={change} className={field} />
        </label>
        <label className="block text-sm">
          Car images (1 to 5; JPG, PNG or WEBP; 3 MB each)
          <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => setFiles([...e.target.files])} className={field} />
        </label>
        <div className="flex flex-wrap gap-2">
          {form.images.map((src) => (
            <div key={src} className="relative">
              <img src={SERVER + src} alt="Saved car" className="h-20 w-28 rounded object-cover" />
              <button type="button" aria-label="Remove image" onClick={() => setForm({ ...form, images: form.images.filter((i) => i !== src) })}
                className="absolute right-1 top-1 rounded bg-white p-0.5"><X size={14} /></button>
            </div>
          ))}
        </div>
        {files.length > 0 && <p className="text-sm text-slate-600">{files.length} new image(s) selected</p>}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <div className="flex gap-2">
          <button disabled={saving} className="rounded bg-brand px-4 py-2 text-white disabled:opacity-50">{saving ? 'Saving…' : 'Save car'}</button>
          <button type="button" onClick={() => { setForm(null); setError(''); }} className="rounded border border-slate-300 px-4 py-2">Cancel</button>
        </div>
      </form>
    );
  }

  if (viewing) {
    return (
      <section className="max-w-3xl space-y-4">
        <h1 className="text-2xl font-bold">{viewing.brand} {viewing.model}</h1>
        <div className="flex flex-wrap gap-2">
          {viewing.images?.map((src) => <img key={src} src={SERVER + src} alt={`${viewing.brand} ${viewing.model}`} className="h-44 rounded object-cover" />)}
        </div>
        <dl className="grid gap-3 sm:grid-cols-2">
          {INPUTS.map(([name, label]) => (
            <div key={name}><dt className="text-sm text-slate-500">{label}</dt><dd>{viewing[name]}</dd></div>
          ))}
          <div><dt className="text-sm text-slate-500">Air conditioned</dt><dd>{viewing.airConditioned ? 'Yes' : 'No'}</dd></div>
          <div><dt className="text-sm text-slate-500">Driver available</dt><dd>{viewing.driverAvailable ? 'Yes' : 'No'}</dd></div>
        </dl>
        <p>{viewing.description}</p>
        <div className="flex gap-2">
          <button onClick={() => open(viewing)} className="rounded bg-brand px-4 py-2 text-white">Edit car</button>
          <button onClick={() => setViewing(null)} className="rounded border border-slate-300 px-4 py-2">Back to cars</button>
        </div>
      </section>
    );
  }

  return (
    <section>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl font-bold">Manage cars</h1>
        <input aria-label="Search cars" placeholder="Search brand, model, number" value={search} onChange={(e) => setSearch(e.target.value)} className="rounded border border-slate-300 bg-white p-2 text-sm" />
        <button onClick={() => open()} className="flex items-center gap-1 rounded bg-brand px-4 py-2 text-white"><Plus size={16} /> Add car</button>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      {loading && <p className="mt-6">Loading…</p>}
      {!loading && shown.length === 0 && <p className="mt-6 text-slate-600">No cars found.</p>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((car) => (
          <article key={car._id} className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <img src={car.images?.[0] ? SERVER + car.images[0] : undefined} alt={`${car.brand} ${car.model}`} className="h-44 w-full object-cover" />
            <div className="space-y-1 p-4">
              <h2 className="font-semibold">{car.brand} {car.model} ({car.year})</h2>
              <p className="text-sm text-slate-600">{car.registrationNumber}, {car.seats} seats, {car.status}</p>
              <p className="font-bold">{money(car.pricePerDay)} per day</p>
              <p className="text-sm text-slate-600">{car.minDays} to {car.maxDays} days</p>
              <div className="flex gap-4 pt-2 text-sm">
                <button onClick={() => setViewing(car)} className="flex items-center gap-1"><Eye size={16} /> View</button>
                <button onClick={() => open(car)} className="flex items-center gap-1"><Pencil size={16} /> Edit</button>
                <button onClick={() => remove(car)} className="flex items-center gap-1 text-red-700"><Trash2 size={16} /> Delete</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}