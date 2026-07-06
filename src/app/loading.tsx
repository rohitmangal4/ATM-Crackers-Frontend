import { Loader2 } from "lucide-react";

export default function GlobalLoading() {
  return (
    <div className="fixed inset-0 z-50 bg-bg/80 backdrop-blur-xs flex flex-col items-center justify-center gap-3">
      <div className="relative flex items-center justify-center">
        {/* Pulsing base */}
        <div className="w-12 h-12 rounded-full bg-soft-red border border-primary/20 animate-ping absolute" />
        {/* Spinner */}
        <Loader2 className="w-10 h-10 animate-spin text-primary relative z-10" />
      </div>
      <p className="text-xs font-semibold text-text-secondary tracking-wider uppercase animate-pulse">
        Loading ATM Crackers...
      </p>
    </div>
  );
}
