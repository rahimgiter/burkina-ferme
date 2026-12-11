export default function Loading() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="h-6 w-48 bg-stone-100 rounded animate-pulse mb-6" />
      <div className="h-12 w-64 bg-stone-100 rounded animate-pulse mb-6" />
      <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4">
        <div className="h-20 bg-stone-50 rounded animate-pulse" />
        <div className="h-32 bg-stone-50 rounded animate-pulse" />
      </div>
    </div>
  );
}