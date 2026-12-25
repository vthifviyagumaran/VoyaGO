import { useEffect, useState } from 'react';
import { Eye, Pencil, Trash2, Plus, X } from 'lucide-react';
import api from '../services/api';

const SERVER = new URL(api.defaults.baseURL).origin;
const EMPTY = {
  name: '', location: '', contactNumber: '', roomType: 'Double', maxPersons: 2, bedrooms: 1,
  bathrooms: 1, pricePerDay: '', status: 'available', airConditioned: false, wifi: false,
  breakfast: false, parking: false, description: '',
};

// [field name, label, type or list of options]
const INPUTS = [
  ['name', 'Hotel name', 'text'], ['location', 'Location', 'text'], ['contactNumber', 'Contact number', 'tel'],
  ['roomType', 'Room type', ['Single', 'Double', 'Family', 'Suite', 'Villa']],
  ['maxPersons', 'Maximum persons', 'number'], ['bedrooms', 'No. of bedrooms', 'number'],
  ['bathrooms', 'No. of bathrooms', 'number'], ['pricePerDay', 'Price per day (LKR)', 'number'],
  ['status', 'Room status', ['available', 'booked']],
];
const FACILITIES = [['airConditioned', 'Air conditioned'], ['wifi', 'Wi-Fi'], ['breakfast', 'Breakfast'], ['parking', 'Parking']];

const field = 'mt-1 w-full rounded border border-slate-300 bg-white p-2';
const message = (err) => err.response?.data?.message || err.message;
const price = (n) => `LKR ${Number(n).toLocaleString('en-LK')}`;
const facilities = (hotel) => FACILITIES.filter(([key]) => hotel[key]).map(([, label]) => label).join(', ') || 'None';

export default function ManageHotels() {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(null);
  const [files, setFiles] = useState([]);
  const [viewing, setViewing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => api.get('/hotels')
    .then(({ data }) => setHotels(data))
    .catch((err) => setError(message(err)))
    .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const open = (hotel) => {
    setError('');
    setViewing(null);
    setFiles([]);
    setForm({ ...EMPTY, ...hotel, images: hotel?.images || [] });
  };

  const change = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const save = async (e) => {
    e.preventDefault();
    const total = form.images.length + files.length;
    if (total < 1 || total > 5) return setError('Add 1 to 5 hotel images');
    setSaving(true);
    setError('');
    const data = new FormData();
    Object.keys(EMPTY).forEach((key) => data.append(key, form[key] ?? ''));
    files.forEach((file) => data.append('images', file));
    if (form._id) data.append('keepImages', JSON.stringify(form.images));
    try {
      await api[form._id ? 'put' : 'post'](form._id ? `/hotels/${form._id}` : '/hotels', data, { timeout: 60000 });
      setForm(null);
      await load();
    } catch (err) {
      setError(message(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (hotel) => {
    if (!window.confirm(`Delete ${hotel.name} (${hotel.roomType} room)?`)) return;
    try {
      await api.delete(`/hotels/${hotel._id}`);
      await load();
    } catch (err) {
      setError(message(err));
    }
  };

  if (form) {
    return (
      <form onSubmit={save} className="max-w-3xl space-y-4">
        <h1 className="text-2xl font-bold">{form._id ? 'Edit hotel room' : 'Add hotel room'}</h1>
        <div className="grid gap-3 sm:grid-cols-2">
          {INPUTS.map(([name, label, type]) => (
            <label key={name} className="text-sm">
              {label}
              {Array.isArray(type) ? (
                <select name={name} value={form[name]} onChange={change} className={field}>
                  {type.map((o) => <option key={o}>{o}</option>)}
                </select>
              ) : (
                <input name={name} type={type} min={type === 'number' ? 1 : undefined} required value={form[name]} onChange={change} className={field} />
              )}
            </label>
          ))}
        </div>
        <div className="flex flex-wrap gap-6 text-sm">
          {FACILITIES.map(([name, label]) => (
            <label key={name}><input type="checkbox" name={name} checked={form[name]} onChange={change} /> {label}</label>
          ))}
        </div>
        <label className="block text-sm">
          Description
          <textarea name="description" rows="3" maxLength="1000" value={form.description} onChange={change} className={field} />
        </label>
        <label className="block text-sm">
          Images (1 to 5; JPG, PNG or WEBP; 3 MB each)
          <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => setFiles([...e.target.files])} className={field} />
        </label>
        <div className="flex flex-wrap gap-2">
          {form.images.map((src) => (
            <div key={src} className="relative">
              <img src={SERVER + src} alt="Saved room" className="h-20 w-28 rounded object-cover" />
              <button type="button" aria-label="Remove image" onClick={() => setForm({ ...form, images: form.images.filter((i) => i !== src) })}
                className="absolute right-1 top-1 rounded bg-white p-0.5"><X size={14} /></button>
            </div>
          ))}
        </div>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <div className="flex gap-2">
          <button disabled={saving} className="rounded bg-brand px-4 py-2 text-white disabled:opacity-50">{saving ? 'Saving…' : 'Save room'}</button>
          <button type="button" onClick={() => { setForm(null); setError(''); }} className="rounded border border-slate-300 px-4 py-2">Cancel</button>
        </div>
      </form>
    );
  }

  if (viewing) {
    return (
      <section className="max-w-3xl space-y-4">
        <h1 className="text-2xl font-bold">{viewing.name}</h1>
        <div className="flex flex-wrap gap-2">
          {viewing.images?.map((src) => <img key={src} src={SERVER + src} alt={viewing.name} className="h-44 rounded object-cover" />)}
        </div>
        <dl className="grid gap-3 sm:grid-cols-2">
          {INPUTS.map(([name, label]) => (
            <div key={name}><dt className="text-sm text-slate-500">{label}</dt><dd>{viewing[name]}</dd></div>
          ))}
          <div><dt className="text-sm text-slate-500">Facilities</dt><dd>{facilities(viewing)}</dd></div>
        </dl>
        <p>{viewing.description}</p>
        <div className="flex gap-2">
          <button onClick={() => open(viewing)} className="rounded bg-brand px-4 py-2 text-white">Edit room</button>
          <button onClick={() => setViewing(null)} className="rounded border border-slate-300 px-4 py-2">Back to hotels</button>
        </div>
      </section>
    );
  }

  const shown = hotels.filter((h) => `${h.name} ${h.location} ${h.roomType}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <section>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl font-bold">Manage hotels</h1>
        <input aria-label="Search hotels" placeholder="Search name, location, room type" value={search} onChange={(e) => setSearch(e.target.value)} className="rounded border border-slate-300 bg-white p-2 text-sm" />
        <button onClick={() => open()} className="flex items-center gap-1 rounded bg-brand px-4 py-2 text-white"><Plus size={16} /> Add room</button>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      {loading && <p className="mt-6">Loading…</p>}
      {!loading && shown.length === 0 && <p className="mt-6 text-slate-600">No rooms found.</p>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((hotel) => (
          <article key={hotel._id} className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            {hotel.images?.[0] && <img src={SERVER + hotel.images[0]} alt={hotel.name} className="h-44 w-full object-cover" />}
            <div className="space-y-1 p-4">
              <h2 className="font-semibold">{hotel.name}</h2>
              <p className="text-sm text-slate-600">{hotel.location}, {hotel.roomType} room</p>
              <p className="text-sm text-slate-600">{hotel.maxPersons} persons, {hotel.bedrooms} bedroom(s)</p>
              <p className="font-bold">{price(hotel.pricePerDay)} per day</p>
              <p className={`text-sm font-medium capitalize ${hotel.status === 'available' ? 'text-green-700' : 'text-red-700'}`}>{hotel.status}</p>
              <div className="flex gap-4 pt-2 text-sm">
                <button onClick={() => setViewing(hotel)} className="flex items-center gap-1"><Eye size={16} /> View</button>
                <button onClick={() => open(hotel)} className="flex items-center gap-1"><Pencil size={16} /> Edit</button>
                <button onClick={() => remove(hotel)} className="flex items-center gap-1 text-red-700"><Trash2 size={16} /> Delete</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}