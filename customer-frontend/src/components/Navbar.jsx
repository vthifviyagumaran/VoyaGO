import { Link, NavLink } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const links = [['/destinations', 'Destinations'], ['/packages', 'Packages'], ['/hotels', 'Hotels'],
    ['/transport', 'Transport'], ['/car-rental', 'Car rental']];
  if (user) links.push(['/my-bookings', 'My bookings'], ['/my-enquiries', 'My enquiries'], ['/profile', 'Profile']);

  return (
    <nav className="flex flex-wrap items-center gap-4 bg-brand px-6 py-3 text-white">
      <Link to="/" className="mr-auto flex items-center gap-2 font-bold"><MapPin size={20} /> VoyaGo</Link>
      {links.map(([to, text]) => <NavLink key={to} to={to} className="text-sm aria-[current=page]:underline">{text}</NavLink>)}
      {user ? <button onClick={logout} className="text-sm">Sign out</button> : (
        <><Link to="/login" className="text-sm">Sign in</Link><Link to="/register" className="text-sm">Register</Link></>
      )}
    </nav>
  );
}
