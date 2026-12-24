import { LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <header className="flex justify-end gap-4 border-b border-slate-200 bg-white px-6 py-3 text-sm">
      <span>{user.name}</span>
      <button onClick={logout} className="flex items-center gap-1"><LogOut size={16} /> Sign out</button>
    </header>
  );
}
