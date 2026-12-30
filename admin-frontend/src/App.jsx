import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ManageUsers from './pages/ManageUsers';
import ManageStaff from './pages/ManageStaff';
import ManageDestinations from './pages/ManageDestinations';
import ManagePackages from './pages/ManagePackages';
import ManageHotels from './pages/ManageHotels';
import ManageTransport from './pages/ManageTransport';
import ManageCars from './pages/ManageCars';
import ManageBookings from './pages/ManageBookings';
import ManageEnquiries from './pages/ManageEnquiries';
import PackageBookings from './pages/PackageBookings';


// Every page except Login requires a signed-in admin user.
function Layout() {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-6">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar />
      <div className="flex-1">
        <Navbar />
        <main className="p-6"><Outlet /></main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/manage-users" element={<ManageUsers />} />
        <Route path="/manage-staff" element={<ManageStaff />} />
        <Route path="/manage-destinations" element={<ManageDestinations />} />
        <Route path="/manage-packages" element={<ManagePackages />} />
        <Route path="/manage-hotels" element={<ManageHotels />} />
        <Route path="/manage-transport" element={<ManageTransport />} />
        <Route path="/manage-cars" element={<ManageCars />} />
        <Route path="/manage-bookings" element={<ManageBookings />} />
        <Route path="/manage-enquiries" element={<ManageEnquiries />} />
        <Route path="/package-bookings" element={<PackageBookings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
