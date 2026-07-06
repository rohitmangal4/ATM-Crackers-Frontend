"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log exception to logging services
    console.error("Unhandled Runtime Exception:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-6 text-text-primary font-sans">
      <div className="max-w-md w-full card p-8 text-center space-y-6 border border-border shadow-lg animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-soft-red text-primary flex items-center justify-center mx-auto shadow-sm">
          <AlertTriangle className="w-8 h-8" />
        </div>
        
        <div className="space-y-2">
          <h1 className="heading-3">Something went wrong</h1>
          <p className="body text-text-secondary max-w-xs mx-auto">
            An unexpected error occurred. We have logged the issue and are looking into it.
          </p>
        </div>

        {error.message && (
          <div className="bg-bg-secondary p-3 rounded-lg border border-border/70 text-left font-mono text-[11px] text-text-secondary break-all max-h-32 overflow-y-auto">
            {error.message}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <button
            onClick={() => reset()}
            className="btn btn-primary btn-sm h-10 px-5 flex items-center gap-1.5 justify-center"
          >
            <RotateCcw className="w-4 h-4" />
            Try Again
          </button>
          <Link
            href="/"
            className="btn btn-secondary btn-sm h-10 px-5 flex items-center gap-1.5 justify-center"
          >
            <Home className="w-4 h-4" />
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
