"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import {
  TrendingUp,
  ShoppingBag,
  Users,
  AlertTriangle,
  DollarSign,
  Calendar,
  Layers,
  Clock,
  ArrowRight,
  Database,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

// Mock fallbacks if APIs fail
const MOCK_METRICS = {
  totalProducts: 142,
  totalCustomers: 856,
  totalOrders: 1284,
  pendingOrders: 23,
  totalRevenue: 2456000,
  todayOrders: 5,
  todayRevenue: 12450,
  lowStockProducts: 8,
};

const MOCK_ORDERS = [
  { id: "1", orderNumber: "ORD-1284", customerName: "Rajesh K.", grandTotal: 2450, status: "CONFIRMED" },
  { id: "2", orderNumber: "ORD-1283", customerName: "Priya S.", grandTotal: 1200, status: "PACKING" },
  { id: "3", orderNumber: "POS-1282", customerName: "Walk-in", grandTotal: 850, status: "DELIVERED" },
  { id: "4", orderNumber: "ORD-1281", customerName: "Arjun P.", grandTotal: 3100, status: "PENDING" },
];

const MOCK_TOP_PRODUCTS = [
  { productName: "Sky Shot 7 in 1", totalQuantity: 342, totalRevenue: 290700 },
  { productName: "Sparkle Deluxe Pack", totalQuantity: 289, totalRevenue: 130050 },
  { productName: "Ground Chakra Premium", totalQuantity: 256, totalRevenue: 81920 },
  { productName: "Flower Pot Supreme", totalQuantity: 198, totalRevenue: 55440 },
];

const MOCK_TREND = [
  { date: "06/15", orders: 3, revenue: 3800 },
  { date: "06/16", orders: 5, revenue: 5400 },
  { date: "06/17", orders: 2, revenue: 2100 },
  { date: "06/18", orders: 6, revenue: 9800 },
  { date: "06/19", orders: 8, revenue: 14500 },
  { date: "06/20", orders: 4, revenue: 6200 },
  { date: "06/21", orders: 7, revenue: 11200 },
];

const MOCK_CHANNELS = [
  { channel: "ONLINE", orders: "840", revenue: "1680000" },
  { channel: "OFFLINE", orders: "444", revenue: "776000" },
];

const STATUS_CLASSES: Record<string, string> = {
  PENDING: "badge-warning",
  CONFIRMED: "badge-info",
  PACKING: "bg-purple-100 text-purple-700",
  SHIPPED: "bg-indigo-100 text-indigo-700",
  DELIVERED: "badge-success",
  CANCELLED: "badge-error",
};

const CHART_COLORS = ["#C62828", "#E53935"]; // Cracker primary and secondary accent HSL colors

const Skeleton = ({ className }: { className?: string }) => (
  <div className={`animate-pulse bg-bg-tertiary rounded ${className}`} />
);

export default function AdminDashboardPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Queries
  const { data: metrics, isLoading: loadingMetrics, isError: errorMetrics } = useQuery({
    queryKey: ["admin", "dashboard-metrics"],
    queryFn: () => apiClient.get<any>("/analytics/dashboard"),
    retry: false,
  });

  const { data: recentOrders, isLoading: loadingOrders, isError: errorOrders } = useQuery({
    queryKey: ["admin", "recent-orders"],
    queryFn: () => apiClient.get<any>("/analytics/recent-orders?limit=5"),
    retry: false,
  });

  const { data: topProducts, isLoading: loadingTopProducts, isError: errorTopProducts } = useQuery({
    queryKey: ["admin", "top-products"],
    queryFn: () => apiClient.get<any>("/analytics/top-products?limit=5"),
    retry: false,
  });

  const { data: salesTrend, isLoading: loadingTrend, isError: errorTrend } = useQuery({
    queryKey: ["admin", "sales-trend", 30],
    queryFn: () => apiClient.get<any>("/analytics/sales-trend", { params: { days: 30 } }),
    retry: false,
  });

  const { data: channelData, isLoading: loadingChannels, isError: errorChannels } = useQuery({
    queryKey: ["admin", "channel-comparison"],
    queryFn: () => apiClient.get<any>("/analytics/channel-comparison"),
    retry: false,
  });

  const isOffline = errorMetrics || errorOrders || errorTopProducts || errorTrend || errorChannels;

  // Use actual data or fallback to mocks
  const activeMetrics = metrics || MOCK_METRICS;
  const activeOrders = recentOrders || MOCK_ORDERS;
  const activeTopProducts = topProducts || MOCK_TOP_PRODUCTS;

  // Map trend dates for cleaner XAxis labels
  const activeTrend = (salesTrend || MOCK_TREND).map((t: any) => {
    let dateStr = t.date;
    if (t.date && t.date.includes("-")) {
      const parts = t.date.split("-");
      dateStr = `${parts[1]}/${parts[2]}`; // MM/DD
    }
    return {
      date: dateStr,
      revenue: Number(t.revenue),
      orders: Number(t.orders),
    };
  });

  const activeChannels = (channelData || MOCK_CHANNELS).map((c: any) => ({
    name: c.channel === "OFFLINE" ? "POS (In-Store)" : "Online",
    value: Number(c.revenue),
    orders: Number(c.orders),
  }));

  const stats = [
    {
      label: "Today's Sales",
      value: `₹${Number(activeMetrics.todayRevenue).toLocaleString("en-IN")}`,
      icon: DollarSign,
      color: "bg-emerald-50 text-emerald-600 border border-emerald-100",
      description: `${activeMetrics.todayOrders} new orders today`,
    },
    {
      label: "Monthly Sales (Est.)",
      value: `₹${(Number(activeMetrics.todayRevenue || activeMetrics.totalRevenue / 30) * 30).toLocaleString("en-IN")}`,
      icon: Calendar,
      color: "bg-blue-50 text-blue-600 border border-blue-100",
      description: "Based on today's rate",
    },
    {
      label: "Total Orders",
      value: activeMetrics.totalOrders.toLocaleString("en-IN"),
      icon: ShoppingBag,
      color: "bg-indigo-50 text-indigo-600 border border-indigo-100",
      description: "Lifetime processed",
    },
    {
      label: "Pending Orders",
      value: activeMetrics.pendingOrders.toLocaleString("en-IN"),
      icon: Clock,
      color:
        activeMetrics.pendingOrders > 0
          ? "bg-amber-50 text-amber-600 border border-amber-100"
          : "bg-gray-50 text-gray-500 border border-gray-100",
      description: "Awaiting fulfillment",
    },
    {
      label: "Total Customers",
      value: activeMetrics.totalCustomers.toLocaleString("en-IN"),
      icon: Users,
      color: "bg-purple-50 text-purple-600 border border-purple-100",
      description: "Registered buyers",
    },
    {
      label: "Active Catalog",
      value: activeMetrics.totalProducts.toLocaleString("en-IN"),
      icon: Layers,
      color: "bg-sky-50 text-sky-600 border border-sky-100",
      description: "Visible listed items",
    },
    {
      label: "Low Stock Items",
      value: activeMetrics.lowStockProducts.toString(),
      icon: AlertTriangle,
      color:
        activeMetrics.lowStockProducts > 0
          ? "bg-rose-50 text-rose-600 border border-rose-100 animate-pulse"
          : "bg-gray-50 text-gray-500 border border-gray-100",
      description: "Reorder required",
    },
    {
      label: "Total Revenue",
      value: `₹${Number(activeMetrics.totalRevenue).toLocaleString("en-IN")}`,
      icon: TrendingUp,
      color: "bg-teal-50 text-teal-600 border border-teal-100",
      description: "Cumulative turnover",
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="heading-2">Dashboard</h1>
          <p className="body-small mt-1">
            Welcome back! Here's a live overview of your Crackers Shop metrics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isOffline && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-100 text-amber-700 text-xs font-medium animate-pulse shrink-0">
              <Database className="w-3.5 h-3.5" />
              <span>Offline Demo Mode</span>
            </div>
          )}
          <Link href="/admin/reports" className="btn btn-secondary btn-sm flex items-center gap-1">
            View Analytics Reports
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="card p-5 hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="caption text-xs font-semibold uppercase tracking-wider">
                {stat.label}
              </span>
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <stat.icon className="w-4 h-4" />
              </div>
            </div>
            {loadingMetrics ? (
              <Skeleton className="h-8 w-28 mt-1" />
            ) : (
              <p className="text-2xl font-bold text-text-primary">{stat.value}</p>
            )}
            <p className="text-xs text-text-tertiary mt-2 font-medium">{stat.description}</p>
          </div>
        ))}
      </div>

      {/* Charts Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Trend Chart */}
        <div className="card p-6 lg:col-span-2">
          <h3 className="heading-4 mb-4 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-primary" /> Sales Trend (Last 30 Days)
          </h3>
          <div className="h-72 w-full">
            {!mounted || loadingTrend ? (
              <div className="w-full h-full flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activeTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C62828" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#C62828" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tickLine={false} style={{ fontSize: 11 }} />
                  <YAxis tickLine={false} style={{ fontSize: 11 }} />
                  <Tooltip
                    formatter={(val) => [`₹${Number(val).toLocaleString()}`, "Revenue"]}
                    contentStyle={{ borderRadius: 10, border: "1px solid #E5E7EB", fontFamily: "Inter" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#C62828"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Channel Breakdown Pie Chart */}
        <div className="card p-6">
          <h3 className="heading-4 mb-4 flex items-center gap-1.5">
            <ShoppingBag className="w-4 h-4 text-primary" /> Sales Channel Revenue
          </h3>
          <div className="h-72 w-full flex flex-col items-center justify-center">
            {!mounted || loadingChannels ? (
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            ) : (
              <>
                <div className="h-56 w-full relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={activeChannels}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {activeChannels.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val) => `₹${Number(val).toLocaleString()}`} />
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Inside Circle Summary */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[10px] text-text-tertiary uppercase tracking-wider font-bold">
                      Revenue Total
                    </span>
                    <span className="text-lg font-bold text-text-primary">
                      ₹
                      {activeChannels.reduce((sum: number, item: any) => sum + item.value, 0).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                {/* Custom Legends */}
                <div className="flex gap-4 text-xs font-semibold mt-2">
                  {activeChannels.map((item: any, idx: number) => (
                    <div key={item.name} className="flex items-center gap-1.5">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                      />
                      <span className="text-text-secondary">{item.name}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders + Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="card p-6 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <h3 className="heading-4">Recent Orders</h3>
            <Link
              href="/admin/orders"
              className="text-xs text-primary font-semibold hover:underline flex items-center gap-1 group"
            >
              View All{" "}
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="flex-1 space-y-3">
            {loadingOrders ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="flex justify-between py-2 border-b border-border-light last:border-0"
                >
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3.5 w-16" />
                  </div>
                  <Skeleton className="h-6 w-16" />
                </div>
              ))
            ) : activeOrders.length === 0 ? (
              <div className="h-full flex items-center justify-center py-8">
                <p className="text-sm text-text-tertiary">No recent orders found</p>
              </div>
            ) : (
              activeOrders.map((order: any) => {
                const customerName = order.customerName || order.user?.name || "Walk-in Customer";
                const total = order.grandTotal || order.total || 0;
                const statusLabel = (order.status || "PENDING").toUpperCase();
                const statusClass = STATUS_CLASSES[statusLabel] || "badge-neutral";

                return (
                  <div
                    key={order.id}
                    className="flex items-center justify-between py-2.5 border-b border-border-light last:border-0 hover:bg-hover-bg/30 px-1.5 rounded-lg transition-colors"
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-text-primary">
                        {order.orderNumber}
                      </span>
                      <span className="text-xs text-text-secondary mt-0.5">{customerName}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-text-primary">
                        ₹{Number(total).toLocaleString("en-IN")}
                      </span>
                      <span className={`badge shrink-0 text-[10px] py-0.5 px-2 ${statusClass}`}>
                        {statusLabel.toLowerCase()}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Top Selling Products */}
        <div className="card p-6 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <h3 className="heading-4">Top Selling Products</h3>
            <Link
              href="/admin/products"
              className="text-xs text-primary font-semibold hover:underline flex items-center gap-1 group"
            >
              View All{" "}
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="flex-1 space-y-3">
            {loadingTopProducts ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="flex justify-between py-2.5 border-b border-border-light last:border-0"
                >
                  <div className="flex gap-3">
                    <Skeleton className="w-6 h-6 rounded" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <div className="space-y-1 items-end flex flex-col">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-3 w-10" />
                  </div>
                </div>
              ))
            ) : activeTopProducts.length === 0 ? (
              <div className="h-full flex items-center justify-center py-8">
                <p className="text-sm text-text-tertiary">No product sales yet</p>
              </div>
            ) : (
              activeTopProducts.map((product: any, idx: number) => {
                const totalRevenue = product.totalRevenue || product.revenue || 0;
                const quantity = product.totalQuantity || product.sold || 0;

                return (
                  <div
                    key={product.productName || idx}
                    className="flex items-center justify-between py-2.5 border-b border-border-light last:border-0 hover:bg-hover-bg/30 px-1.5 rounded-lg transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded bg-bg-tertiary flex items-center justify-center text-[10px] font-bold text-text-secondary">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-semibold text-text-primary line-clamp-1">
                        {product.productName}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-text-primary">
                        ₹{Number(totalRevenue).toLocaleString("en-IN")}
                      </p>
                      <p className="text-[10px] text-text-tertiary font-medium">{quantity} sold</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
