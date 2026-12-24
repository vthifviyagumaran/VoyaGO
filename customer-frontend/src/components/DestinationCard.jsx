export default function DestinationCard({ destination }) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="font-semibold">{destination.name}</h2>
      <p className="text-sm text-slate-600">{destination.district}</p>
    </article>
  );
}
