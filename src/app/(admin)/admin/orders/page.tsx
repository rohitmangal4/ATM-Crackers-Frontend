"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { apiClient } from "@/lib/api-client";
import { Search, Eye, X, Loader2, Calendar, ShoppingBag, Clock, DollarSign, Printer } from "lucide-react";

// Mock Fallbacks
const MOCK_ORDERS = [
  { id: "1", orderNumber: "ORD-20260615-AB01", customerName: "Rajesh Kumar", customerPhone: "+91 98765 43210", grandTotal: 2450, subtotal: 2500, discountAmount: 50, items: [{ productName: "10cm Color Sparklers (Box of 10)", productPrice: 50, quantity: 2, lineTotal: 100 }, { productName: "Sky Shot 7 in 1", productPrice: 850, quantity: 2, lineTotal: 1700 }], status: "PENDING", channel: "ONLINE", createdAt: "2026-06-15T10:00:00.000Z", shippingAddress: { line1: "123 Main St", city: "Chennai", pincode: "600001" }, notes: "Deliver in the evening." },
  { id: "2", orderNumber: "POS-20260616-CD02", customerName: "Walk-in", customerPhone: "-", grandTotal: 850, subtotal: 850, discountAmount: 0, items: [{ productName: "Flower Pot Supreme", productPrice: 280, quantity: 3, lineTotal: 840 }], status: "DELIVERED", channel: "OFFLINE", createdAt: "2026-06-16T11:00:00.000Z", shippingAddress: null, notes: null },
];

const STATUS_MAP: Record<string, { label: string; class: string }> = {
  PENDING: { label: "Pending", class: "badge-warning" },
  CONFIRMED: { label: "Confirmed", class: "badge-info" },
  PACKING: { label: "Packing", class: "bg-purple-100 text-purple-700" },
  SHIPPED: { label: "Shipped", class: "bg-indigo-100 text-indigo-700" },
  DELIVERED: { label: "Delivered", class: "badge-success" },
  CANCELLED: { label: "Cancelled", class: "badge-error" },
};

const VALID_TRANSITIONS: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PACKING", "CANCELLED"],
  PACKING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export default function AdminOrdersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [channelFilter, setChannelFilter] = useState("all");
  const [page, setPage] = useState(1);
  const limit = 10;

  // Drawer / details modal
  const [viewingOrder, setViewingOrder] = useState<any | null>(null);

  // Queries
  const { data: ordersData, isLoading: loadingOrders } = useQuery({
    queryKey: ["admin", "orders", page, search, statusFilter, channelFilter],
    queryFn: () => 
      apiClient.get<any>("/orders", {
        params: {
          page,
          limit,
          status: statusFilter !== "all" ? statusFilter : undefined,
          channel: channelFilter !== "all" ? channelFilter : undefined,
        }
      }),
    retry: false,
  });

  const { data: statsData } = useQuery({
    queryKey: ["admin", "orders-stats"],
    queryFn: () => apiClient.get<any>("/orders/stats"),
    retry: false,
  });

  // Mutations
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => 
      apiClient.patch(`/orders/${id}/status`, { status }),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "orders-stats"] });
      // If currently viewing, update detailed order view
      if (viewingOrder && viewingOrder.id === variables.id) {
        setViewingOrder((prev: any) => ({ ...prev, status: variables.status }));
      }
    },
  });

  const handleStatusChange = (id: string, status: string) => {
    const promise = updateStatusMutation.mutateAsync({ id, status });
    toast.promise(promise, {
      loading: "Updating order status...",
      success: "Order status updated successfully!",
      error: (err: any) => err.message || "Failed to update order status",
    });
  };

  const activeOrders = ordersData?.data || MOCK_ORDERS;
  const activeStats = statsData || {
    totalOrders: activeOrders.length,
    pendingOrders: activeOrders.filter((o: any) => o.status === "PENDING").length,
    todayOrders: activeOrders.length,
    totalRevenue: activeOrders.reduce((sum: number, o: any) => sum + Number(o.grandTotal), 0),
  };

  const filteredOrders = activeOrders.filter((o: any) => {
    const customer = o.customerName || o.user?.name || "Walk-in";
    if (search && !o.orderNumber.toLowerCase().includes(search.toLowerCase()) && !customer.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handlePrint = (order: any) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const itemsHtml = order.items.map((item: any) => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${item.productName}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">₹${Number(item.productPrice).toLocaleString()}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">₹${Number(item.lineTotal).toLocaleString()}</td>
      </tr>
    `).join("");

    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice - ${order.orderNumber}</title>
          <style>
            body { font-family: sans-serif; padding: 20px; color: #333; }
            .header { border-bottom: 2px solid #C62828; padding-bottom: 10px; margin-bottom: 20px; }
            .title { color: #C62828; font-size: 24px; font-weight: bold; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background-color: #f5f5f5; padding: 8px; text-align: left; }
            .total-section { margin-top: 30px; text-align: right; font-size: 16px; }
          </style>
        </head>
        <body onload="window.print(); window.close();">
          <div class="header">
            <div class="title">ATM CRACKERS</div>
            <p>Invoice & Pack slip</p>
          </div>
          <div>
            <p><strong>Order Number:</strong> ${order.orderNumber}</p>
            <p><strong>Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
            <p><strong>Channel:</strong> ${order.channel === 'ONLINE' ? 'Online E-Commerce' : 'POS Counter'}</p>
            <p><strong>Customer:</strong> ${order.customerName || order.user?.name || 'Walk-in'}</p>
            <p><strong>Phone:</strong> ${order.customerPhone || order.user?.phone || '-'}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th style="text-align: right;">Price</th>
                <th style="text-align: center;">Qty</th>
                <th style="text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>
          <div class="total-section">
            <p>Subtotal: ₹${Number(order.subtotal).toLocaleString()}</p>
            <p>Discount: -₹${Number(order.discountAmount || 0).toLocaleString()}</p>
            <h3>Grand Total: ₹${Number(order.grandTotal).toLocaleString()}</h3>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="heading-2">Orders</h1>
        <p className="body-small mt-1">Review orders placed online or processed live at the POS billing terminal.</p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Orders", count: activeStats.totalOrders, color: "bg-indigo-50 border-indigo-100 text-indigo-700", icon: ShoppingBag },
          { label: "Pending", count: activeStats.pendingOrders, color: "bg-amber-50 border-amber-100 text-amber-700", icon: Clock },
          { label: "Today's Volume", count: activeStats.todayOrders, color: "bg-emerald-50 border-emerald-100 text-emerald-700", icon: Calendar },
          { label: "Revenue Collected", count: `₹${Number(activeStats.totalRevenue).toLocaleString("en-IN")}`, color: "bg-teal-50 border-teal-100 text-teal-700", icon: DollarSign },
        ].map((s) => (
          <div key={s.label} className={`rounded-xl p-4 border flex items-center justify-between ${s.color}`}>
            <div>
              <p className="text-2xl font-bold">{s.count}</p>
              <p className="text-xs font-semibold uppercase opacity-80 mt-1">{s.label}</p>
            </div>
            <div className="p-2 bg-white/50 rounded-lg">
              <s.icon className="w-5 h-5 opacity-80" />
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="input-icon-wrapper flex-1">
          <Search className="input-icon" />
          <input 
            type="text" 
            placeholder="Search by order number or customer name..." 
            className="input w-full text-sm" 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
          />
        </div>
        <select 
          className="input text-sm w-full sm:w-40" 
          value={statusFilter} 
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          {Object.entries(STATUS_MAP).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
        <select 
          className="input text-sm w-full sm:w-36" 
          value={channelFilter} 
          onChange={(e) => setChannelFilter(e.target.value)}
        >
          <option value="all">All Channels</option>
          <option value="ONLINE">Online Store</option>
          <option value="OFFLINE">POS Billing</option>
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-bg-secondary border-b border-border">
                <th className="text-left text-xs font-semibold text-text-secondary uppercase tracking-wider px-4 py-3">Order #</th>
                <th className="text-left text-xs font-semibold text-text-secondary uppercase tracking-wider px-4 py-3">Customer</th>
                <th className="text-center text-xs font-semibold text-text-secondary uppercase tracking-wider px-4 py-3">Channel</th>
                <th className="text-right text-xs font-semibold text-text-secondary uppercase tracking-wider px-4 py-3">Total Amount</th>
                <th className="text-center text-xs font-semibold text-text-secondary uppercase tracking-wider px-4 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-text-secondary uppercase tracking-wider px-4 py-3">Date</th>
                <th className="text-center text-xs font-semibold text-text-secondary uppercase tracking-wider px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loadingOrders ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-4 py-4"><div className="h-4 bg-bg-tertiary rounded w-28" /></td>
                    <td className="px-4 py-4"><div className="h-6 bg-bg-tertiary rounded w-36" /></td>
                    <td className="px-4 py-4"><div className="h-4 bg-bg-tertiary rounded w-16 mx-auto" /></td>
                    <td className="px-4 py-4"><div className="h-4 bg-bg-tertiary rounded w-16 ml-auto" /></td>
                    <td className="px-4 py-4"><div className="h-6 bg-bg-tertiary rounded w-20 mx-auto" /></td>
                    <td className="px-4 py-4"><div className="h-4 bg-bg-tertiary rounded w-24" /></td>
                    <td className="px-4 py-4"><div className="h-6 bg-bg-tertiary rounded w-8 mx-auto" /></td>
                  </tr>
                ))
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-sm text-text-secondary">
                    No orders matching selected filters.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order: any) => {
                  const customer = order.customerName || order.user?.name || "Walk-in";
                  const phone = order.customerPhone || order.user?.phone || "-";
                  const status = STATUS_MAP[order.status] || STATUS_MAP.PENDING;

                  return (
                    <tr key={order.id} className="hover:bg-bg-secondary/50 transition-colors">
                      <td className="px-4 py-3 text-sm font-semibold text-text-primary">{order.orderNumber}</td>
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-text-primary">{customer}</p>
                        <p className="text-xs text-text-tertiary">{phone}</p>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${order.channel === 'ONLINE' ? 'bg-blue-50 text-blue-700' : 'bg-orange-50 text-orange-700'}`}>
                          {order.channel === "ONLINE" ? "Online" : "POS"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-bold text-text-primary">
                        ₹{Number(order.grandTotal).toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {order.status === "DELIVERED" || order.status === "CANCELLED" ? (
                          <span className={`inline-block text-xs font-semibold px-2 py-1 rounded ${status.class}`}>
                            {status.label}
                          </span>
                        ) : (
                          <select
                            value={order.status}
                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                            className={`text-xs font-semibold px-2 py-1 rounded border-0 outline-none cursor-pointer ${status.class}`}
                            disabled={updateStatusMutation.isPending}
                          >
                            <option value={order.status} className="bg-white text-text-primary">
                              {status.label}
                            </option>
                            {(VALID_TRANSITIONS[order.status] || []).map((k) => (
                              <option key={k} value={k} className="bg-white text-text-primary">
                                {STATUS_MAP[k]?.label || k}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-text-secondary">
                        {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button 
                            onClick={() => setViewingOrder(order)}
                            className="p-1.5 text-text-secondary hover:text-primary rounded-md hover:bg-bg-secondary transition-colors"
                            title="View Details"
                          >
                            <Eye className="w-4.5 h-4.5" />
                          </button>
                          <button 
                            onClick={() => handlePrint(order)}
                            className="p-1.5 text-text-secondary hover:text-primary rounded-md hover:bg-bg-secondary transition-colors"
                            title="Print Invoice"
                          >
                            <Printer className="w-4.5 h-4.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Slide-out Drawer */}
      {viewingOrder && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 animate-fade-in">
          <div className="w-full max-w-lg bg-white h-full shadow-xl flex flex-col animate-slide-in relative">
            <button 
              onClick={() => setViewingOrder(null)}
              className="absolute left-4 top-4 p-1 rounded-lg text-text-secondary hover:text-text-primary hover:bg-hover-bg"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="px-6 py-5 border-b border-border bg-bg-secondary flex items-center justify-between">
              <div className="ml-8">
                <h3 className="heading-4 text-text-primary">{viewingOrder.orderNumber}</h3>
                <p className="text-xs text-text-secondary mt-0.5">
                  Placed on {new Date(viewingOrder.createdAt).toLocaleString()}
                </p>
              </div>
              <button 
                onClick={() => handlePrint(viewingOrder)}
                className="btn btn-secondary btn-xs flex items-center gap-1"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Customer summary */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-text-tertiary">Customer Details</h4>
                <div className="bg-bg-secondary p-3.5 rounded-lg border border-border-light text-sm space-y-1">
                  <p className="font-semibold text-text-primary">
                    {viewingOrder.customerName || viewingOrder.user?.name || "Walk-in Guest"}
                  </p>
                  <p className="text-text-secondary">
                    Phone: {viewingOrder.customerPhone || viewingOrder.user?.phone || "-"}
                  </p>
                  {viewingOrder.user?.email && (
                    <p className="text-text-secondary">Email: {viewingOrder.user.email}</p>
                  )}
                </div>
              </div>

              {/* Shipping Address */}
              {viewingOrder.shippingAddress && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-text-tertiary">Delivery Address</h4>
                  <div className="bg-bg-secondary p-3.5 rounded-lg border border-border-light text-sm text-text-secondary leading-relaxed">
                    <p>{viewingOrder.shippingAddress.line1}</p>
                    {viewingOrder.shippingAddress.line2 && <p>{viewingOrder.shippingAddress.line2}</p>}
                    <p>
                      {viewingOrder.shippingAddress.city}, {viewingOrder.shippingAddress.state || ""} - {viewingOrder.shippingAddress.pincode}
                    </p>
                  </div>
                </div>
              )}

              {/* Order Notes */}
              {viewingOrder.notes && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-text-tertiary">Order Notes</h4>
                  <p className="text-sm italic text-text-secondary bg-yellow-50/50 p-3 rounded-lg border border-yellow-100">
                    &ldquo;{viewingOrder.notes}&rdquo;
                  </p>
                </div>
              )}

              {/* Items List */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-text-tertiary">Items Ordered</h4>
                <div className="border border-border rounded-lg overflow-hidden divide-y divide-border">
                  {viewingOrder.items.map((item: any, i: number) => (
                    <div key={i} className="p-3.5 flex justify-between items-start text-sm hover:bg-hover-bg/30">
                      <div>
                        <p className="font-semibold text-text-primary">{item.productName}</p>
                        <p className="text-xs text-text-tertiary mt-0.5">
                          ₹{Number(item.productPrice).toLocaleString()} &times; {item.quantity}
                        </p>
                      </div>
                      <span className="font-bold text-text-primary text-right">
                        ₹{Number(item.lineTotal).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price Summary */}
              <div className="border-t border-border pt-4 space-y-2.5">
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">Subtotal</span>
                  <span className="text-text-primary font-medium">₹{Number(viewingOrder.subtotal).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">Discount applied</span>
                  <span className="text-red-600 font-medium">-₹{Number(viewingOrder.discountAmount || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-base font-bold pt-2 border-t border-border-light">
                  <span className="text-text-primary">Grand Total</span>
                  <span className="text-primary">₹{Number(viewingOrder.grandTotal).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
