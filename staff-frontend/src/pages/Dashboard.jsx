import { useEffect, useState } from 'react';
import api from '../services/api';
import DashboardCard from '../components/DashboardCard';

export default function Dashboard() {
  const [status, setStatus] = useState('Checking the API…');

  useEffect(() => {
    api.get('/health')
      .then(({ data }) => setStatus(`Connected to ${data.service}`))
      .catch(() => setStatus('Cannot reach the API. Start the backend on port 5000.'));
  }, []);

  return (
    <section>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p role="status" className="mt-2 text-sm">{status}</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {['Bookings', 'Car rentals', 'Enquiries'].map((t) => <DashboardCard key={t} title={t} value="-" />)}
      </div>
    </section>
  );
}
