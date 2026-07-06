"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw, ArrowLeft, ShoppingBag } from "lucide-react";

export default function CustomerError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Storefront Error Captured:", error);
  }, [error]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-16 text-text-primary text-center">
      <div className="max-w-md mx-auto card p-8 bg-white border border-border shadow-md space-y-6">
        <div className="w-16 h-16 rounded-full bg-soft-red text-primary flex items-center justify-center mx-auto shadow-xs">
          <AlertCircle className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h2 className="heading-3">Storefront Notice</h2>
          <p className="body-small text-text-secondary max-w-xs mx-auto">
            We are having trouble loading this shop catalog page. Please double-check your connection or reload the page.
          </p>
        </div>

        {error.message && (
          <div className="bg-bg-secondary p-3.5 rounded-lg border border-border/50 text-left font-mono text-[10px] text-text-secondary break-all max-h-24 overflow-y-auto">
            {error.message}
          </div>
        )}

        <div className="flex flex-col gap-2.5 pt-2">
          <button
            onClick={() => reset()}
            className="btn btn-primary h-10 w-full flex items-center gap-1.5 justify-center font-semibold text-sm"
          >
            <RotateCcw className="w-4 h-4" />
            Reload Page
          </button>
          <div className="flex gap-2">
            <Link
              href="/"
              className="btn btn-secondary h-10 flex-1 flex items-center gap-1.5 justify-center text-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Go Back
            </Link>
            <Link
              href="/products"
              className="btn btn-secondary h-10 flex-1 flex items-center gap-1.5 justify-center text-xs"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Browse Products
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
