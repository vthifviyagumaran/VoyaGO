import { useEffect, useState } from 'react';
import { Eye, Pencil, Trash2, Plus, X } from 'lucide-react';
import api from '../services/api';

const SERVER = new URL(api.defaults.baseURL).origin;
const EMPTY = {
  title: '', destinations: '', category: 'Cultural', durationDays: 3, durationNights: 2, price: '',
  maxPersons: 10, startLocation: '', transport: 'Van', meals: 'Breakfast', status: 'available',
  description: '', itinerary: '', included: '', excluded: '',
};

// [field name, label, type or list of options]
const INPUTS = [
  ['title', 'Package title', 'text'], ['destinations', 'Destinations', 'text'],
  ['category', 'Category', ['Adventure', 'Beach', 'Cultural', 'Wildlife', 'Hill Country', 'Honeymoon', 'Family']],
  ['durationDays', 'Days', 'number'], ['durationNights', 'Nights', 'number'],
  ['price', 'Price per person (LKR)', 'number'], ['maxPersons', 'Maximum persons', 'number'],
  ['startLocation', 'Start location', 'text'],
  ['transport', 'Transport', ['Car', 'Van', 'Bus', 'Train', 'Not included']],
  ['meals', 'Meals', ['None', 'Breakfast', 'Half board', 'Full board']],
  ['status', 'Status', ['available', 'unavailable']],
];
const AREAS = [['description', 'Description'], ['itinerary', 'Day by day plan'], ['included', 'Included'], ['excluded', 'Not included']];

const field = 'mt-1 w-full rounded border border-slate-300 bg-white p-2';
const message = (err) => err.response?.data?.message || err.message;
const money = (n) => `LKR ${Number(n).toLocaleString('en-LK')}`;

export default function ManagePackages() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(null);
  const [files, setFiles] = useState([]);
  const [viewing, setViewing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => api.get('/packages')
    .then(({ data }) => setPackages(data))
    .catch((err) => setError(message(err)))
    .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const open = (pkg) => {
    setError('');
    setViewing(null);
    setFiles([]);
    setForm({ ...EMPTY, ...pkg, images: pkg?.images || [] });
  };

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    const total = form.images.length + files.length;
    if (total < 1 || total > 5) return setError('Add 1 to 5 package images');
    setSaving(true);
    setError('');
    const data = new FormData();
    Object.keys(EMPTY).forEach((key) => data.append(key, form[key] ?? ''));
    files.forEach((file) => data.append('images', file));
    if (form._id) data.append('keepImages', JSON.stringify(form.images));
    try {
      await api[form._id ? 'put' : 'post'](form._id ? `/packages/${form._id}` : '/packages', data, { timeout: 60000 });
      setForm(null);
      await load();
    } catch (err) {
      setError(message(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (pkg) => {
    if (!window.confirm(`Delete ${pkg.title}?`)) return;
    try {
      await api.delete(`/packages/${pkg._id}`);
      await load();
    } catch (err) {
      setError(message(err));
    }
  };

  if (form) {
    return (
      <form onSubmit={save} className="max-w-3xl space-y-4">
        <h1 className="text-2xl font-bold">{form._id ? 'Edit package' : 'Add package'}</h1>
        <div className="grid gap-3 sm:grid-cols-2">
          {INPUTS.map(([name, label, type]) => (
            <label key={name} className="text-sm">
              {label}
              {Array.isArray(type) ? (
                <select name={name} value={form[name]} onChange={change} className={field}>
                  {type.map((o) => <option key={o}>{o}</option>)}
                </select>
              ) : (
                <input name={name} type={type} min={type === 'number' ? (name === 'durationNights' ? 0 : 1) : undefined}
                  required value={form[name]} onChange={change} className={field} />
              )}
            </label>
          ))}
        </div>
        {AREAS.map(([name, label]) => (
          <label key={name} className="block text-sm">
            {label}
            <textarea name={name} rows="3" maxLength="3000" value={form[name]} onChange={change} className={field} />
          </label>
        ))}
        <label className="block text-sm">
          Images (1 to 5; JPG, PNG or WEBP; 3 MB each)
          <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => setFiles([...e.target.files])} className={field} />
        </label>
        <div className="flex flex-wrap gap-2">
          {form.images.map((src) => (
            <div key={src} className="relative">
              <img src={SERVER + src} alt="Saved package" className="h-20 w-28 rounded object-cover" />
              <button type="button" aria-label="Remove image" onClick={() => setForm({ ...form, images: form.images.filter((i) => i !== src) })}
                className="absolute right-1 top-1 rounded bg-white p-0.5"><X size={14} /></button>
            </div>
          ))}
        </div>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <div className="flex gap-2">
          <button disabled={saving} className="rounded bg-brand px-4 py-2 text-white disabled:opacity-50">{saving ? 'Saving…' : 'Save package'}</button>
          <button type="button" onClick={() => { setForm(null); setError(''); }} className="rounded border border-slate-300 px-4 py-2">Cancel</button>
        </div>
      </form>
    );
  }

  if (viewing) {
    return (
      <section className="max-w-3xl space-y-4">
        <h1 className="text-2xl font-bold">{viewing.title}</h1>
        <div className="flex flex-wrap gap-2">
          {viewing.images?.map((src) => <img key={src} src={SERVER + src} alt={viewing.title} className="h-44 rounded object-cover" />)}
        </div>
        <dl className="grid gap-3 sm:grid-cols-2">
          {INPUTS.map(([name, label]) => (
            <div key={name}><dt className="text-sm text-slate-500">{label}</dt><dd>{viewing[name]}</dd></div>
          ))}
        </dl>
        {AREAS.map(([name, label]) => viewing[name] && (
          <div key={name}>
            <h2 className="font-semibold">{label}</h2>
            <p className="whitespace-pre-line">{viewing[name]}</p>
          </div>
        ))}
        <div className="flex gap-2">
          <button onClick={() => open(viewing)} className="rounded bg-brand px-4 py-2 text-white">Edit package</button>
          <button onClick={() => setViewing(null)} className="rounded border border-slate-300 px-4 py-2">Back to packages</button>
        </div>
      </section>
    );
  }

  const shown = packages.filter((p) => `${p.title} ${p.destinations} ${p.category}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <section>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl font-bold">Manage packages</h1>
        <input aria-label="Search packages" placeholder="Search title, destination, category" value={search} onChange={(e) => setSearch(e.target.value)} className="rounded border border-slate-300 bg-white p-2 text-sm" />
        <button onClick={() => open()} className="flex items-center gap-1 rounded bg-brand px-4 py-2 text-white"><Plus size={16} /> Add package</button>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      {loading && <p className="mt-6">Loading…</p>}
      {!loading && shown.length === 0 && <p className="mt-6 text-slate-600">No packages found.</p>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((pkg) => (
          <article key={pkg._id} className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            {pkg.images?.[0] && <img src={SERVER + pkg.images[0]} alt={pkg.title} className="h-44 w-full object-cover" />}
            <div className="space-y-1 p-4">
              <h2 className="font-semibold">{pkg.title}</h2>
              <p className="text-sm text-slate-600">{pkg.destinations}</p>
              <p className="text-sm text-slate-600">{pkg.durationDays} days, {pkg.durationNights} nights, {pkg.category}</p>
              <p className="font-bold">{money(pkg.price)} per person</p>
              <p className={`text-sm font-medium capitalize ${pkg.status === 'available' ? 'text-green-700' : 'text-red-700'}`}>{pkg.status}</p>
              <div className="flex gap-4 pt-2 text-sm">
                <button onClick={() => setViewing(pkg)} className="flex items-center gap-1"><Eye size={16} /> View</button>
                <button onClick={() => open(pkg)} className="flex items-center gap-1"><Pencil size={16} /> Edit</button>
                <button onClick={() => remove(pkg)} className="flex items-center gap-1 text-red-700"><Trash2 size={16} /> Delete</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}