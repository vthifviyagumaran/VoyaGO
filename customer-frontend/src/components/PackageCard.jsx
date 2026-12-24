export default function PackageCard({ pkg }) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="font-semibold">{pkg.title}</h2>
      <p className="text-sm text-slate-600">{pkg.durationDays} days, LKR {pkg.price}</p>
    </article>
  );
}
