import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const COUNTRIES = ['Sri Lanka', 'India', 'Australia', 'Canada', 'China', 'France', 'Germany',
  'Italy', 'Japan', 'Maldives', 'Russia', 'United Kingdom', 'United States'];
const inputClass = 'mt-1 w-full rounded border border-slate-300 bg-white p-2';
const message = (err) => err.response?.data?.message || err.message;

// Private images need the token, so load them through axios.
function IdPhoto({ index, label }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let url;
    let active = true;
    api.get(`/auth/profile/id-photo/${index}`, { responseType: 'blob' })
      .then(({ data }) => {
        if (!active) return;
        url = URL.createObjectURL(data);
        setSrc(url);
      })
      .catch(() => {});
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [index]);
  return src ? <img src={src} alt={label} className="w-full rounded border" /> : <p>Loading image...</p>;
}

export default function Profile() {
  const { updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(null); // null = view mode
  const [files, setFiles] = useState({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/auth/profile')
      .then(({ data }) => setProfile(data.profile))
      .catch((err) => setError(message(err)));
  }, []);

  if (!profile) return <p className="p-4">{error || 'Loading...'}</p>;

  const isNic = profile.idType === 'nic';
  const newType = form?.country.trim().toLowerCase() === 'sri lanka' ? 'nic' : 'passport';
  const typeChanged = form && newType !== profile.idType;

  const startEdit = () => {
    const { name, phone = '', address = '', country = 'Sri Lanka', idNumber = '' } = profile;
    setForm({ name, phone, address, country, idNumber });
    setFiles({});
    setError('');
  };

  const change = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value, ...(name === 'country' && { idNumber: '' }) });
    if (name === 'country') setFiles({});
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if ((files.passportPhotos?.length || 0) > 2) return setError('Choose up to 2 passport images');

    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    Object.entries(files).forEach(([k, list]) => list.forEach((f) => data.append(k, f)));

    setSaving(true);
    try {
      const res = await api.put('/auth/profile', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      setProfile(res.data.profile);
      updateUser({ name: res.data.profile.name });
      setForm(null);
    } catch (err) {
      setError(message(err));
    } finally {
      setSaving(false);
    }
  };

  const input = (name, label) => (
    <label className="block text-sm">
      {label}
      <input required name={name} value={form[name]} onChange={change} className={inputClass} />
    </label>
  );

  const fileInput = (name, label, multiple = false) => (
    <label className="block text-sm">
      {label}
      <input type="file" name={name} multiple={multiple} required={typeChanged}
        accept="image/jpeg,image/png,image/webp" className={inputClass}
        onChange={(e) => setFiles({ ...files, [name]: Array.from(e.target.files) })} />
    </label>
  );

  if (!form) {
    const rows = [
      ['Name', profile.name], ['Email', profile.email], ['Telephone No', profile.phone],
      ['Address', profile.address], ['Country', profile.country],
      [isNic ? 'NIC Number' : 'Passport Number', profile.idNumber],
    ];
    return (
      <div className="mx-auto mt-12 max-w-md space-y-4 p-4">
        <h1 className="text-2xl font-bold">My profile</h1>
        {rows.map(([label, value]) => (
          <p key={label} className="text-sm"><span className="font-semibold">{label}: </span>{value || '-'}</p>
        ))}
        {Array.from({ length: profile.photoCount }, (_, i) => (
          <IdPhoto key={`${profile.updatedAt}-${i}`} index={i}
            label={isNic ? `NIC ${i === 0 ? 'front' : 'back'}` : `Passport image ${i + 1}`} />
        ))}
        <button onClick={startEdit} className="w-full rounded bg-brand p-2 text-white">Edit</button>
      </div>
    );
  }

  const options = COUNTRIES.includes(form.country) ? COUNTRIES : [...COUNTRIES, form.country];

  return (
    <form onSubmit={submit} className="mx-auto mt-12 max-w-md space-y-4 p-4">
      <h1 className="text-2xl font-bold">Edit profile</h1>
      {input('name', 'Name')}
      {input('phone', 'Telephone No')}
      {input('address', 'Address')}
      <label className="block text-sm">
        Country
        <select name="country" value={form.country} onChange={change} className={inputClass}>
          {options.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      {input('idNumber', newType === 'nic' ? 'NIC Number' : 'Passport Number')}

      <div key={form.country} className="space-y-4">
        {newType === 'nic' ? (
          <>
            {fileInput('nicFront', 'New NIC front image')}
            {fileInput('nicBack', 'New NIC back image')}
          </>
        ) : fileInput('passportPhotos', 'New passport images (1 or 2)', true)}
      </div>

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button disabled={saving} className="w-full rounded bg-brand p-2 text-white disabled:opacity-50">
        {saving ? 'Saving...' : 'Save'}
      </button>
      <button type="button" onClick={() => { setForm(null); setError(''); }} className="w-full rounded border p-2">
        Cancel
      </button>
    </form>
  );
}