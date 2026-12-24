import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({});
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto mt-12 max-w-sm space-y-4 p-4">
      <h1 className="text-2xl font-bold">Create your account</h1>
      {['name', 'email', 'password'].map((field) => (
        <label key={field} className="block text-sm capitalize">
          {field}
          <input
            required
            type={field === 'name' ? 'text' : field}
            minLength={field === 'password' ? 8 : undefined}
            onChange={(e) => setForm({ ...form, [field]: e.target.value })}
            className="mt-1 w-full rounded border border-slate-300 bg-white p-2"
          />
        </label>
      ))}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button className="w-full rounded bg-brand p-2 text-white">Create account</button>
    </form>
  );
}
