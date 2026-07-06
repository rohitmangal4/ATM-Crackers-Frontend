export default function CustomerLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
      {/* Banner / Hero Skeleton */}
      <div className="h-64 sm:h-80 w-full bg-gray-200 rounded-2xl animate-pulse" />

      {/* Grid Filter Bar Skeleton */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between py-4 border-b border-border/40">
        <div className="h-5 w-40 bg-gray-200 rounded animate-pulse" />
        <div className="flex gap-2 w-full sm:w-auto">
          <div className="h-9 w-28 bg-gray-200 rounded animate-pulse" />
          <div className="h-9 w-36 bg-gray-200 rounded animate-pulse" />
        </div>
      </div>

      {/* Products Grid Skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="card bg-white p-3 border border-border/70 space-y-3.5">
            {/* Image Box */}
            <div className="aspect-square w-full bg-gray-150 rounded-xl animate-pulse" />
            
            {/* Texts */}
            <div className="space-y-2">
              <div className="h-3 w-1/3 bg-gray-150 rounded animate-pulse" />
              <div className="h-4 w-4/5 bg-gray-200 rounded animate-pulse" />
              <div className="h-3.5 w-1/2 bg-gray-250 rounded animate-pulse" />
            </div>

            {/* Button */}
            <div className="h-8 w-full bg-gray-150 rounded-lg animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}
