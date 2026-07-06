"use client";

import Link from "next/link";
import { useState } from "react";
import { Phone, ArrowRight } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";

export default function CustomerSignInPage() {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((s) => s.login);
  const router = useRouter();

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length !== 10) {
      toast.error("Phone number must be exactly 10 digits");
      return;
    }
    setLoading(true);
    const toastId = toast.loading("Sending OTP...");
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1"}/auth/otp/send`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone: cleanPhone }),
        },
      );
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to send OTP");
      }
      toast.success("OTP sent successfully!", { id: toastId });
      setPhone(cleanPhone);
      setStep("otp");
    } catch (err: any) {
      setError(err.message);
      toast.error(err.message || "Failed to send OTP", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (otp.length !== 6) {
      toast.error("OTP must be exactly 6 digits");
      return;
    }
    setLoading(true);
    const toastId = toast.loading("Verifying OTP...");
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1"}/auth/otp/verify`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone, otp }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Invalid OTP");
      login(data.user, data.accessToken);
      try {
        const { useCartStore } = await import("@/store/cart-store");
        await useCartStore.getState().loadCart();
      } catch {}
      toast.success("Logged in successfully!", { id: toastId });
      router.push("/");
    } catch (err: any) {
      setError(err.message);
      toast.error(err.message || "Failed to verify OTP", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-bg-secondary via-white to-soft-red/20 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">🧨</span>
          </div>
          <h1 className="heading-1 text-2xl">Welcome to ATM Crackers</h1>
          <p className="text-sm text-text-secondary mt-1">Sign in with your phone number</p>
        </div>

        <div className="card p-6 md:p-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          {step === "phone" ? (
            <form onSubmit={handleSendOtp}>
              <div className="mb-6">
                <label className="text-sm font-medium text-text-primary mb-1 block">Phone Number</label>
                <div className="input-icon-wrapper">
                  <Phone className="input-icon" />
                  <input
                    type="tel"
                    className="input w-full"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
                {loading ? "Sending..." : "Send OTP"}
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp}>
              <p className="text-sm text-text-secondary mb-4">
                We&apos;ve sent a 6-digit OTP to <span className="font-medium text-text-primary">{phone}</span>
              </p>
              <div className="mb-6">
                <label className="text-sm font-medium text-text-primary mb-1 block">Enter OTP</label>
                <input
                  type="text"
                  className="input w-full text-center text-2xl tracking-[0.5em] font-mono"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  maxLength={6}
                  placeholder="------"
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading || otp.length !== 6}>
                {loading ? "Verifying..." : "Verify & Sign In"}
              </button>
              <button
                type="button"
                onClick={() => { setStep("phone"); setOtp(""); setError(""); }}
                className="btn btn-ghost btn-sm w-full mt-3"
              >
                Change Phone Number
              </button>
            </form>
          )}
        </div>

        <div className="text-center mt-6 space-y-2">
          <Link href="/login" className="text-sm text-text-secondary hover:text-primary block">
            Admin? Sign in here →
          </Link>
          <Link href="/" className="text-sm text-primary hover:underline block">
            ← Back to Store
          </Link>
        </div>
      </div>
    </div>
  );
}
