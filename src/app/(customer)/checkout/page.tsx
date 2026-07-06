"use client";

import Link from "next/link";
import { useState } from "react";
import { MapPin, Tag, CheckCircle, ArrowLeft, CreditCard, Truck, Loader2 } from "lucide-react";
import { toast } from "react-hot-toast";
import { useCartStore } from "@/store/cart-store";

export default function CheckoutPage() {
  const { items, getSubtotal, clearCart } = useCartStore();
  const [step, setStep] = useState(1); // 1=address, 2=review, 3=success
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponError, setCouponError] = useState("");
  const [address, setAddress] = useState({
    name: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "Tamil Nadu",
    pincode: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [placedOrderNumber, setPlacedOrderNumber] = useState("");

  const subtotal = getSubtotal();
  const shipping = subtotal >= 2000 ? 0 : 99;
  const total = Math.max(0, subtotal - couponDiscount + shipping);

  const handleApplyCoupon = async () => {
    if (!couponCode) return;
    setCouponError("");
    const toastId = toast.loading("Validating coupon code...");
    const token = localStorage.getItem("access_token");
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1"}/coupons/validate`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            code: couponCode,
            subtotal,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Invalid coupon");
      }
      setCouponDiscount(Number(data.discount));
      toast.success("Coupon applied successfully!", { id: toastId });
    } catch (err: any) {
      setCouponError(err.message || "Failed to validate coupon");
      setCouponDiscount(0);
      toast.error(err.message || "Invalid coupon code", { id: toastId });
    }
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    setError("");
    const toastId = toast.loading("Placing your order...");
    const token = localStorage.getItem("access_token");
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1"}/orders/checkout`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            shippingAddress: address,
            couponCode: couponCode || undefined,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to place order");
      }
      setPlacedOrderNumber(data.orderNumber);
      await clearCart();
      toast.success("Order placed successfully!", { id: toastId });
      setStep(3);
    } catch (err: any) {
      setError(err.message || "Order placement failed. Please try again.");
      toast.error(err.message || "Failed to place order", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  const handleContinueToReview = () => {
    if (!address.name || address.name.length < 3 || address.name.length > 50) {
      toast.error("Full name must be between 3 and 50 characters");
      return;
    }
    const cleanPhone = address.phone.replace(/\D/g, "");
    if (cleanPhone.length !== 10) {
      toast.error("Phone number must be exactly 10 digits");
      return;
    }
    if (!address.line1 || address.line1.length < 5 || address.line1.length > 100) {
      toast.error("Address Line 1 must be between 5 and 100 characters");
      return;
    }
    if (address.line2 && address.line2.length > 100) {
      toast.error("Address Line 2 must not exceed 100 characters");
      return;
    }
    if (!address.city || address.city.length < 3 || address.city.length > 50) {
      toast.error("City must be between 3 and 50 characters");
      return;
    }
    const cleanPincode = address.pincode.replace(/\D/g, "");
    if (cleanPincode.length !== 6) {
      toast.error("Pincode must be exactly 6 digits");
      return;
    }

    setAddress(prev => ({ ...prev, phone: cleanPhone, pincode: cleanPincode }));
    setStep(2);
  };

  if (items.length === 0 && step !== 3) {
    return (
      <section className="section-spacing text-text-primary">
        <div className="container-page max-w-lg text-center">
          <div className="card p-12">
            <div className="text-6xl mb-4">🛒</div>
            <h1 className="heading-2 mb-2">Nothing to Checkout</h1>
            <p className="body-large mb-6">Your cart is empty. Add some products first.</p>
            <Link href="/products" className="btn btn-primary btn-lg">Browse Products</Link>
          </div>
        </div>
      </section>
    );
  }

  if (step === 3) {
    return (
      <section className="section-spacing text-text-primary">
        <div className="container-page max-w-lg text-center">
          <div className="card p-12">
            <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-success" />
            </div>
            <h1 className="heading-1 mb-2">Order Placed!</h1>
            <p className="body-large mb-2">Thank you for your order.</p>
            <p className="text-sm text-text-secondary mb-6">
              Order <span className="font-semibold text-text-primary">{placedOrderNumber}</span> has been confirmed. You&apos;ll receive updates on your registered phone number.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/orders" className="btn btn-primary btn-lg">View My Orders</Link>
              <Link href="/products" className="btn btn-secondary btn-lg">Continue Shopping</Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section-spacing text-text-primary">
      <div className="container-page">
        <Link href="/cart" className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-primary mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Cart
        </Link>
        <h1 className="heading-1 mb-8">Checkout</h1>

        {/* Progress steps */}
        <div className="flex items-center gap-4 mb-8">
          {[{ num: 1, label: "Address" }, { num: 2, label: "Review & Pay" }].map((s) => (
            <div key={s.num} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= s.num ? 'bg-primary text-white' : 'bg-bg-tertiary text-text-secondary'}`}>
                {step > s.num ? <CheckCircle className="w-4 h-4" /> : s.num}
              </div>
              <span className={`text-sm font-medium ${step >= s.num ? 'text-text-primary' : 'text-text-tertiary'}`}>{s.label}</span>
              {s.num < 2 && <div className="w-12 h-0.5 bg-border mx-1" />}
            </div>
          ))}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg mb-6 max-w-4xl">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {step === 1 && (
              <div className="card p-6">
                <h2 className="heading-3 mb-4 flex items-center gap-2"><MapPin className="w-5 h-5 text-primary" /> Delivery Address</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-text-primary mb-1 block">Full Name *</label>
                    <input className="input w-full" value={address.name} onChange={(e) => setAddress({ ...address, name: e.target.value })} placeholder="John Doe" required />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-text-primary mb-1 block">Phone *</label>
                    <input className="input w-full" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} placeholder="+91 98765 43210" required />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-sm font-medium text-text-primary mb-1 block">Address Line 1 *</label>
                    <input className="input w-full" value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })} placeholder="House/Flat No, Street" required />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-sm font-medium text-text-primary mb-1 block">Address Line 2</label>
                    <input className="input w-full" value={address.line2} onChange={(e) => setAddress({ ...address, line2: e.target.value })} placeholder="Area, Landmark" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-text-primary mb-1 block">City *</label>
                    <input className="input w-full" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} placeholder="Sivakasi" required />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-text-primary mb-1 block">Pincode *</label>
                    <input className="input w-full" value={address.pincode} onChange={(e) => setAddress({ ...address, pincode: e.target.value })} placeholder="626123" required />
                  </div>
                </div>
                <button onClick={handleContinueToReview} className="btn btn-primary btn-lg mt-6 w-full sm:w-auto cursor-pointer">
                  Continue to Review
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div className="card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="heading-3 flex items-center gap-2"><MapPin className="w-5 h-5 text-primary" /> Delivery Address</h2>
                    <button onClick={() => setStep(1)} className="text-sm text-primary hover:underline cursor-pointer">Edit</button>
                  </div>
                  <p className="text-sm text-text-primary font-medium">{address.name}</p>
                  <p className="text-sm text-text-secondary">{address.line1}{address.line2 ? `, ${address.line2}` : ""}</p>
                  <p className="text-sm text-text-secondary">{address.city}, {address.state} - {address.pincode}</p>
                  <p className="text-sm text-text-secondary">{address.phone}</p>
                </div>

                <div className="card p-6">
                  <h2 className="heading-3 mb-4">Order Items ({items.length})</h2>
                  <div className="divide-y divide-border">
                    {items.map((item) => (
                      <div key={item.product.id} className="flex items-center gap-4 py-3">
                        <div className="w-12 h-12 bg-bg-tertiary rounded-lg flex items-center justify-center shrink-0 overflow-hidden">
                          {item.product.imageUrl ? (
                            <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-xl opacity-20">🧨</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-text-primary line-clamp-1">{item.product.name}</p>
                          <p className="text-xs text-text-secondary">Qty: {item.quantity}</p>
                        </div>
                        <span className="text-sm font-semibold">₹{(item.product.price * item.quantity).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card p-6">
                  <h2 className="heading-3 mb-4 flex items-center gap-2"><CreditCard className="w-5 h-5 text-primary" /> Payment</h2>
                  <div className="p-4 bg-bg-secondary rounded-lg flex items-center gap-3">
                    <Truck className="w-5 h-5 text-success" />
                    <div>
                      <p className="text-sm font-medium">Cash on Delivery</p>
                      <p className="text-xs text-text-secondary">Pay when your order is delivered</p>
                    </div>
                  </div>
                </div>

                <button onClick={handlePlaceOrder} className="btn btn-primary btn-xl w-full cursor-pointer flex items-center justify-center gap-2" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" /> Placing Order...
                    </>
                  ) : (
                    `Place Order — ₹${total.toLocaleString()}`
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Order summary sidebar */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-24">
              <h2 className="heading-4 mb-4">Order Summary</h2>
              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">Subtotal</span>
                  <span className="font-medium">₹{subtotal.toLocaleString()}</span>
                </div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-sm text-success font-medium">
                    <span>Coupon Discount</span>
                    <span>-₹{couponDiscount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">Shipping</span>
                  <span className="font-medium">{shipping === 0 ? <span className="text-success">FREE</span> : `₹${shipping}`}</span>
                </div>
                <div className="border-t border-border pt-3 flex justify-between">
                  <span className="font-semibold">Total</span>
                  <span className="text-xl font-bold text-primary">₹{total.toLocaleString()}</span>
                </div>
              </div>

              {/* Coupon input */}
              {step < 3 && (
                <div className="mt-4 border-t border-border pt-4">
                  <label className="text-sm font-medium text-text-primary mb-1 block flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" /> Have a coupon?
                  </label>
                  <div className="flex gap-2">
                    <input
                      className="input flex-1 text-sm uppercase"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Enter code"
                      disabled={couponDiscount > 0}
                    />
                    <button
                      onClick={handleApplyCoupon}
                      className="btn btn-secondary btn-sm cursor-pointer"
                      disabled={!couponCode || couponDiscount > 0}
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && (
                    <p className="text-xs text-red-600 mt-1">{couponError}</p>
                  )}
                  {couponDiscount > 0 && (
                    <p className="text-xs text-success font-semibold mt-1 flex items-center gap-1">
                      ✓ Coupon applied successfully!
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
