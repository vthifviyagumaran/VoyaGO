import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ManageDestinations from './pages/ManageDestinations';
import ManagePackages from './pages/ManagePackages';
import ManageHotels from './pages/ManageHotels';
import ManageTransport from './pages/ManageTransport';
import ManageCars from './pages/ManageCars';
import TravelBookings from './pages/TravelBookings';
import CarRentalRequests from './pages/CarRentalRequests';
import CustomerEnquiries from './pages/CustomerEnquiries';

// Every page except Login requires a signed-in staff user.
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
        <Route path="/manage-destinations" element={<ManageDestinations />} />
        <Route path="/manage-packages" element={<ManagePackages />} />
        <Route path="/manage-hotels" element={<ManageHotels />} />
        <Route path="/manage-transport" element={<ManageTransport />} />
        <Route path="/manage-cars" element={<ManageCars />} />
        <Route path="/travel-bookings" element={<TravelBookings />} />
        <Route path="/car-rental-requests" element={<CarRentalRequests />} />
        <Route path="/customer-enquiries" element={<CustomerEnquiries />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
