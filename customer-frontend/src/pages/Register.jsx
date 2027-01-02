import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const COUNTRIES = ['Sri Lanka', 'India', 'Australia', 'Canada', 'China', 'France', 'Germany',
  'Italy', 'Japan', 'Maldives', 'Russia', 'United Kingdom', 'United States', 'Other'];
const inputClass = 'mt-1 w-full rounded border border-slate-300 bg-white p-2';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ country: 'Sri Lanka' });
  const [otherCountry, setOtherCountry] = useState('');
  const [files, setFiles] = useState({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const country = form.country === 'Other' ? otherCountry.trim() : form.country;
  const isLocal = country.toLowerCase() === 'sri lanka';

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const pickFiles = (e) => {
    const picked = Array.from(e.target.files);
    const max = e.target.name === 'passportPhotos' ? 2 : 1;
    if (picked.length > max || picked.some((f) => f.size > 5 * 1024 * 1024)) {
      setError(`Choose up to ${max} image(s), each under 5MB`);
      e.target.value = '';
      setFiles({ ...files, [e.target.name]: [] });
      return;
    }
    setError('');
    setFiles({ ...files, [e.target.name]: picked });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    const data = new FormData();
    ['name', 'email', 'password', 'phone', 'address'].forEach((k) => data.append(k, form[k] || ''));
    data.append('country', country);
    data.append(isLocal ? 'nicNumber' : 'passportNumber', (isLocal ? form.nicNumber : form.passportNumber) || '');
    const fields = isLocal ? ['nicFront', 'nicBack'] : ['passportPhotos'];
    fields.forEach((k) => (files[k] || []).forEach((f) => data.append(k, f)));

    setSaving(true);
    try {
      await register(data);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  const input = (name, label, props = {}) => (
    <label key={name} className="block text-sm">
      {label}
      <input required name={name} value={form[name] || ''} onChange={change} className={inputClass} {...props} />
    </label>
  );

  const fileInput = (name, label, props = {}) => (
    <label key={name} className="block text-sm">
      {label}
      <input required type="file" name={name} accept="image/jpeg,image/png,image/webp"
        onChange={pickFiles} className={inputClass} {...props} />
    </label>
  );

  return (
    <form onSubmit={submit} className="mx-auto mt-12 max-w-sm space-y-4 p-4">
      <h1 className="text-2xl font-bold">Create your account</h1>

      {input('name', 'Name')}
      {input('email', 'Email', { type: 'email' })}
      {input('password', 'Password', { type: 'password', minLength: 8 })}
      {input('phone', 'Telephone No', { type: 'tel' })}

      <label className="block text-sm">
        Address
        <textarea required name="address" rows={3} value={form.address || ''} onChange={change} className={inputClass} />
      </label>

      <label className="block text-sm">
        Country
        <select name="country" value={form.country} className={inputClass}
          onChange={(e) => { change(e); setFiles({}); }}>
          {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>

      {form.country === 'Other' && (
        <label className="block text-sm">
          Country name
          <input required value={otherCountry} onChange={(e) => setOtherCountry(e.target.value)} className={inputClass} />
        </label>
      )}

      <div key={`${form.country}-${isLocal}`} className="space-y-4">
        {isLocal ? (
          <>
            {input('nicNumber', 'NIC Number')}
            {fileInput('nicFront', 'NIC front image')}
            {fileInput('nicBack', 'NIC back image')}
          </>
        ) : (
          <>
            {input('passportNumber', 'Passport Number')}
            {fileInput('passportPhotos', 'Passport images (1 or 2)', { multiple: true })}
          </>
        )}
      </div>

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button disabled={saving} className="w-full rounded bg-brand p-2 text-white disabled:opacity-50">
        {saving ? 'Creating...' : 'Create account'}
      </button>
    </form>
  );
}