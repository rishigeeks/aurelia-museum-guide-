export default function Loading() {
  return (
    <div className="space-y-6 py-8">
      <div className="h-10 w-64 animate-pulse rounded-xl bg-stone-800" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-72 animate-pulse rounded-2xl border border-stone-800 bg-stone-900"
          />
        ))}
      </div>
    </div>
  );
}
