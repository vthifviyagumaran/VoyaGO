import PackageBookingHistory from '../components/PackageBookingHistory';

export default function MyBookings() {
  return (
    <section>
      <h1 className="text-2xl font-bold">My bookings</h1>
      <p className="mt-2 text-slate-600">Click a section to see your bookings.</p>

      <div className="mt-6 space-y-3">
        <BookingSection title="Car bookings">
          <p className="text-slate-600">Coming soon.</p>
        </BookingSection>
        <BookingSection title="Hotel bookings">
          <p className="text-slate-600">Coming soon.</p>
        </BookingSection>
        <BookingSection title="Package bookings">
          <PackageBookingHistory />
        </BookingSection>
      </div>
    </section>
  );
}

function BookingSection({ title, children }) {
  return (
    <details className="rounded-xl border border-slate-200 bg-white">
      <summary className="cursor-pointer p-4 font-medium">{title}</summary>
      <div className="border-t border-slate-200 p-4">{children}</div>
    </details>
  );
}