"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Package, Clock, MapPin, Loader2, ChevronDown, ChevronUp } from "lucide-react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  PENDING: { label: "Pending", color: "bg-yellow-100 text-yellow-700" },
  CONFIRMED: { label: "Confirmed", color: "bg-blue-100 text-blue-700" },
  PACKING: { label: "Packing", color: "bg-purple-100 text-purple-700" },
  SHIPPED: { label: "Shipped", color: "bg-indigo-100 text-indigo-700" },
  DELIVERED: { label: "Delivered", color: "bg-green-100 text-green-700" },
  CANCELLED: { label: "Cancelled", color: "bg-red-100 text-red-700" },
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchOrders() {
      setLoading(true);
      const token = localStorage.getItem("access_token");
      try {
        const res = await fetch(`${API_BASE_URL}/orders/my/orders`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!res.ok) throw new Error();
        const result = await res.json();
        setOrders(result.data || result);
      } catch {
        setError("Failed to load your orders. Please try again.");
      } finally {
        setLoading(false);
      }
    }
    fetchOrders();
  }, []);

  const toggleExpand = (orderId: string) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <section className="section-spacing text-text-primary">
      <div className="container-page max-w-3xl">
        <h1 className="heading-1 mb-8">My Orders</h1>

        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : error ? (
          <div className="card p-8 text-center border-red-100 bg-red-50/50">
            <p className="text-red-600 font-medium mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="btn btn-primary"
            >
              Retry
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="text-6xl mb-4">📦</div>
            <h2 className="heading-2 mb-2">No Orders Yet</h2>
            <p className="body-large mb-6">
              Place your first order and it will appear here.
            </p>
            <Link href="/products" className="btn btn-primary btn-lg">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const status = STATUS_MAP[order.status] || STATUS_MAP.PENDING;
              const isExpanded = expandedOrderId === order.id;
              const itemsCount = order.items?.reduce(
                (sum: number, item: any) => sum + item.quantity,
                0,
              );

              return (
                <div
                  key={order.id}
                  className="card p-5 transition-all duration-200 border hover:border-text-secondary"
                >
                  <div
                    onClick={() => toggleExpand(order.id)}
                    className="flex flex-wrap items-center justify-between gap-2 mb-2 cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-semibold text-text-primary">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-text-tertiary flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" /> {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full ${status.color}`}
                      >
                        {status.label}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-text-secondary" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-text-secondary" />
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-text-secondary mb-4">
                    {itemsCount} {itemsCount === 1 ? "item" : "items"} • Total:{" "}
                    <span className="font-semibold text-text-primary">
                      ₹{Number(order.grandTotal).toLocaleString()}
                    </span>
                  </p>

                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-border space-y-4 animate-fade-in">
                      {/* Address */}
                      {order.shippingAddress && (
                        <div className="text-xs bg-bg-secondary p-3 rounded-lg flex gap-2">
                          <MapPin className="w-4 h-4 text-text-secondary shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-text-primary">
                              Delivery Address:
                            </p>
                            <p className="text-text-secondary">
                              {order.shippingAddress.name} ({order.shippingAddress.phone})
                            </p>
                            <p className="text-text-secondary">
                              {order.shippingAddress.line1}
                              {order.shippingAddress.line2
                                ? `, ${order.shippingAddress.line2}`
                                : ""}
                            </p>
                            <p className="text-text-secondary">
                              {order.shippingAddress.city} - {order.shippingAddress.pincode}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Items */}
                      <div className="divide-y divide-border">
                        {order.items?.map((item: any, i: number) => (
                          <div key={i} className="flex items-center gap-3 py-3">
                            <div className="w-10 h-10 bg-bg-tertiary rounded-lg flex items-center justify-center shrink-0">
                              <span className="text-lg opacity-20">🧨</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-text-primary line-clamp-1">
                                {item.productName}
                              </p>
                              <p className="text-xs text-text-tertiary">
                                Qty: {item.quantity} • ₹
                                {Number(item.productPrice).toLocaleString()}
                              </p>
                            </div>
                            <span className="text-sm font-semibold text-text-primary">
                              ₹{(Number(item.productPrice) * item.quantity).toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Summary */}
                      <div className="text-xs border-t border-border pt-3 space-y-1.5 text-right font-medium">
                        <div className="flex justify-between">
                          <span className="text-text-secondary">Subtotal</span>
                          <span>₹{Number(order.subtotal).toLocaleString()}</span>
                        </div>
                        {Number(order.discountAmount) > 0 && (
                          <div className="flex justify-between text-success">
                            <span>Discount</span>
                            <span>-₹{Number(order.discountAmount).toLocaleString()}</span>
                          </div>
                        )}
                        <div className="flex justify-between border-t border-border pt-2 text-sm font-bold">
                          <span>Grand Total</span>
                          <span className="text-primary text-base">
                            ₹{Number(order.grandTotal).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {!isExpanded && (
                    <div className="flex justify-end mt-2">
                      <button
                        onClick={() => toggleExpand(order.id)}
                        className="btn btn-secondary btn-sm cursor-pointer"
                      >
                        View Details
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

