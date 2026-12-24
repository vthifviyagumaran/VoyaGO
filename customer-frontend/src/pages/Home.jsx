import { useEffect, useState } from 'react';
import api from '../services/api';

export default function Home() {
  const [status, setStatus] = useState('Checking the API…');

  useEffect(() => {
    api.get('/health')
      .then(({ data }) => setStatus(`Connected to ${data.service}`))
      .catch(() => setStatus('Cannot reach the API. Start the backend on port 5000.'));
  }, []);

  return (
    <section>
      <h1 className="text-3xl font-bold text-brand">Plan your trip around Sri Lanka</h1>
      <p className="mt-2 text-slate-600">Tour packages, hotels, transport and car rental in one place.</p>
      <p role="status" className="mt-6 text-sm">{status}</p>
    </section>
  );
}
