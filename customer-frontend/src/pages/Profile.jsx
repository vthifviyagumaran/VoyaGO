import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();
  return (
    <section>
      <h1 className="text-2xl font-bold">{user.name}</h1>
      <p className="mt-2 text-slate-600">{user.email}</p>
    </section>
  );
}
