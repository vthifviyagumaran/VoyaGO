import { useEffect, useState } from 'react';
import api from '../services/api';

// Private images need the admin token, so load them through axios.
function IdPhoto({ url, label }) {
  const [src, setSrc] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let objectUrl;
    let ignore = false;
    api.get(url, { responseType: 'blob' })
      .then(({ data }) => {
        if (ignore) return;
        objectUrl = URL.createObjectURL(data);
        setSrc(objectUrl);
      })
      .catch(() => {
        if (!ignore) setFailed(true);
      });
    return () => {
      ignore = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [url]);

  if (failed) return <p className="text-sm text-red-700">Could not load {label}</p>;
  if (!src) return <p className="text-sm text-slate-600">Loading {label}...</p>;
  return (
    <a href={src} target="_blank" rel="noreferrer">
      <img src={src} alt={label} className="w-full rounded border border-slate-200" />
      <span className="text-xs text-slate-600">{label}</span>
    </a>
  );
}

export default function CustomerDetails({ id, onClose }) {
  const [customer, setCustomer] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/users/${id}`)
      .then(({ data }) => setCustomer(data.customer))
      .catch((err) => setError(err.response?.data?.message || 'Could not load details.'));
  }, [id]);

  const isNic = customer?.idType === 'nic';
  const rows = customer && [
    ['Name', customer.name],
    ['Email', customer.email],
    ['Telephone No', customer.phone],
    ['Address', customer.address],
    ['Country', customer.country],
    [isNic ? 'NIC Number' : 'Passport Number', customer.idNumber],
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Customer details"
        className="max-h-full w-full max-w-lg overflow-y-auto rounded-lg bg-white p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Customer details</h2>
          <button type="button" onClick={onClose} className="font-semibold underline">Close</button>
        </div>

        {error && <p className="mt-4 text-red-700">{error}</p>}
        {!customer && !error && <p className="mt-4 text-slate-600">Loading...</p>}

        {customer && (
          <>
            <dl className="mt-4 space-y-2 text-sm">
              {rows.map(([label, value]) => (
                <div key={label} className="flex gap-3">
                  <dt className="w-36 shrink-0 font-semibold text-slate-600">{label}</dt>
                  <dd>{value || '-'}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {Array.from({ length: customer.photoCount }, (_, i) => (
                <IdPhoto
                  key={i}
                  url={`/users/${id}/id-photo/${i}`}
                  label={isNic ? `NIC ${i === 0 ? 'front' : 'back'}` : `Passport image ${i + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}