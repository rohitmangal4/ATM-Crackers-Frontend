"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw, LayoutDashboard } from "lucide-react";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Admin Portal Error Captured:", error);
  }, [error]);

  return (
    <div className="min-h-[450px] flex items-center justify-center p-6 text-text-primary">
      <div className="max-w-md w-full card p-8 text-center space-y-6 border border-border shadow-md">
        <div className="w-14 h-14 rounded-full bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center mx-auto shadow-xs">
          <AlertCircle className="w-7 h-7" />
        </div>
        
        <div className="space-y-1.5">
          <h2 className="heading-3">Dashboard Error</h2>
          <p className="body-small text-text-secondary max-w-xs mx-auto">
            Failed to render this dashboard component. This could be due to network latency or database connection issues.
          </p>
        </div>

        {error.message && (
          <div className="bg-bg-secondary p-3 rounded-lg border border-border/50 text-left font-mono text-[10px] text-text-secondary break-all max-h-24 overflow-y-auto">
            {error.message}
          </div>
        )}

        <div className="flex gap-3 justify-center pt-1.5">
          <button
            onClick={() => reset()}
            className="btn btn-primary btn-sm h-9 px-4 flex items-center gap-1.5 justify-center text-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Retry Component
          </button>
          <Link
            href="/admin"
            className="btn btn-secondary btn-sm h-9 px-4 flex items-center gap-1.5 justify-center text-xs"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            Admin Home
          </Link>
        </div>
      </div>
    </div>
  );
}
