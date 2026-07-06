import { Loader2 } from "lucide-react";

export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-fade-in text-text-primary p-1">
      {/* Title skeleton */}
      <div className="space-y-2">
        <div className="h-7 w-48 bg-gray-200 rounded animate-pulse" />
        <div className="h-4 w-72 bg-gray-150 rounded animate-pulse" />
      </div>

      {/* Stats cards grid skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card p-5 bg-white border border-border/80 space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-3 w-20 bg-gray-200 rounded animate-pulse" />
              <div className="w-8 h-8 rounded bg-gray-150 animate-pulse" />
            </div>
            <div className="h-6 w-24 bg-gray-200 rounded animate-pulse" />
            <div className="h-3.5 w-32 bg-gray-100 rounded animate-pulse" />
          </div>
        ))}
      </div>

      {/* Main content grid skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Large container */}
        <div className="card p-6 bg-white border border-border/80 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="h-4 w-40 bg-gray-200 rounded animate-pulse" />
            <div className="h-8 w-24 bg-gray-150 rounded animate-pulse" />
          </div>
          <div className="h-48 w-full bg-gray-100 rounded animate-pulse" />
          <div className="space-y-2">
            <div className="h-4 w-full bg-gray-100 rounded animate-pulse" />
            <div className="h-4 w-11/12 bg-gray-100 rounded animate-pulse" />
          </div>
        </div>

        {/* Small container */}
        <div className="card p-6 bg-white border border-border/80 space-y-4">
          <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-border/40">
                <div className="space-y-1">
                  <div className="h-3.5 w-24 bg-gray-200 rounded animate-pulse" />
                  <div className="h-3 w-16 bg-gray-100 rounded animate-pulse" />
                </div>
                <div className="h-4 w-12 bg-gray-150 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
