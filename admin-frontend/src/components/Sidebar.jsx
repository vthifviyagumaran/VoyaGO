import { NavLink } from 'react-router-dom';

const links = [['/', 'Dashboard'], ['/manage-users', 'Manage users'], ['/manage-staff', 'Manage staff'], ['/manage-destinations', 'Manage destinations'], ['/manage-packages', 'Manage packages'],['/package-bookings', 'Package Bookings'], ['/manage-hotels', 'Manage hotels'], ['/manage-transport', 'Manage transport'], ['/manage-cars', 'Manage cars'], ['/manage-bookings', 'Manage bookings'], ['/manage-enquiries', 'Manage enquiries']];

export default function Sidebar() {
  return (
    <aside className="flex gap-1 overflow-x-auto bg-brand p-3 text-white md:w-56 md:flex-col">
      <p className="mb-3 hidden px-2 font-bold md:block">VoyaGo Admin</p>
      {links.map(([to, text]) => (
        <NavLink key={to} to={to} end className="whitespace-nowrap rounded px-2 py-1 text-sm aria-[current=page]:bg-white/20">{text}</NavLink>
      ))}
    </aside>
  );
}
