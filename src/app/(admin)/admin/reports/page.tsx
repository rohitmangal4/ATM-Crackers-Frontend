"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import {
  TrendingUp,
  FileSpreadsheet,
  Download,
  Calendar,
  Layers,
  ShoppingBag,
  Database,
  Loader2,
  Filter,
  RefreshCw,
  PieChart as PieIcon,
  Tag,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
} from "recharts";

// Mock Fallbacks
const MOCK_CATEGORIES = [
  { categoryName: "Sparklers", totalQuantity: 780, totalRevenue: 39000 },
  { categoryName: "Aerial Shots", totalQuantity: 320, totalRevenue: 272000 },
  { categoryName: "Ground Spinners", totalQuantity: 650, totalRevenue: 208000 },
  { categoryName: "Flower Pots", totalQuantity: 440, totalRevenue: 123200 },
  { categoryName: "Gift Boxes", totalQuantity: 110, totalRevenue: 275000 },
];

const MOCK_PRODUCTS = [
  { productName: "Sky Shot 7 in 1", totalQuantity: 320, totalRevenue: 272000 },
  { productName: "Ground Chakra Supreme", totalQuantity: 400, totalRevenue: 128000 },
  { productName: "Flower Pot Supreme", totalQuantity: 300, totalRevenue: 84000 },
  { productName: "10cm Color Sparklers (Box)", totalQuantity: 500, totalRevenue: 25000 },
  { productName: "Sparkle Deluxe Gift Box", totalQuantity: 50, totalRevenue: 125000 },
];

const MOCK_STATUSES = [
  { status: "DELIVERED", count: 820 },
  { status: "CONFIRMED", count: 120 },
  { status: "PENDING", count: 23 },
  { status: "CANCELLED", count: 15 },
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

const STATUS_COLORS: Record<string, string> = {
  DELIVERED: "#16A34A",
  CONFIRMED: "#2563EB",
  PENDING: "#F59E0B",
  CANCELLED: "#DC2626",
};

const CHART_COLORS = ["#C62828", "#E53935", "#F59E0B", "#16A34A", "#2563EB"];

const Skeleton = ({ className }: { className?: string }) => (
  <div className={`animate-pulse bg-gray-200 rounded ${className}`} />
);

export default function AdminReportsPage() {
  const [mounted, setMounted] = useState(false);
  const [days, setDays] = useState(30);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  // Queries
  const { data: salesTrend, isLoading: loadingTrend, isError: errorTrend } = useQuery({
    queryKey: ["admin", "reports-trend", days],
    queryFn: () => apiClient.get<any>("/analytics/sales-trend", { params: { days } }),
    retry: false,
  });

  const { data: categoriesData, isLoading: loadingCategories, isError: errorCategories } = useQuery({
    queryKey: ["admin", "reports-categories"],
    queryFn: () => apiClient.get<any>("/analytics/category-performance"),
    retry: false,
  });

  const { data: productsData, isLoading: loadingProducts, isError: errorProducts } = useQuery({
    queryKey: ["admin", "reports-products"],
    queryFn: () => apiClient.get<any>("/analytics/top-products", { params: { limit: 25 } }),
    retry: false,
  });

  const { data: statusData, isLoading: loadingStatuses, isError: errorStatuses } = useQuery({
    queryKey: ["admin", "reports-statuses"],
    queryFn: () => apiClient.get<any>("/analytics/orders-by-status"),
    retry: false,
  });

  const isOffline = errorTrend || errorCategories || errorProducts || errorStatuses;

  const activeTrend = salesTrend || MOCK_TREND;
  const activeCategories = categoriesData || MOCK_CATEGORIES;
  const activeProducts = productsData || MOCK_PRODUCTS;
  const activeStatuses = (statusData || MOCK_STATUSES).map((s: any) => ({
    name: s.status,
    value: Number(s.count),
  }));

  // CSV Exporter engine
  const exportToCSV = (data: any[], filename: string, headers: string[]) => {
    if (!data || data.length === 0) {
      alert("No data available to export");
      return;
    }

    const csvRows = [headers.join(",")];

    data.forEach((row) => {
      const values = headers.map((header) => {
        const val = row[header];
        // Handle values containing commas
        if (typeof val === "string" && val.includes(",")) {
          return `"${val.replace(/"/g, '""')}"`;
        }
        return val !== undefined && val !== null ? String(val) : "";
      });
      csvRows.push(values.join(","));
    });

    const csvContent = csvRows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportSales = () => {
    const formatted = activeTrend.map((t: any) => ({
      Date: t.date,
      Orders: t.orders,
      Revenue: t.revenue,
    }));
    exportToCSV(formatted, "sales_trend_report", ["Date", "Orders", "Revenue"]);
  };

  const handleExportProducts = () => {
    const formatted = activeProducts.map((p: any, idx: number) => ({
      Rank: idx + 1,
      ProductName: p.productName,
      QuantitySold: p.totalQuantity,
      Revenue: p.totalRevenue,
    }));
    exportToCSV(formatted, "top_selling_products", ["Rank", "ProductName", "QuantitySold", "Revenue"]);
  };

  const handleExportCategories = () => {
    const formatted = activeCategories.map((c: any) => ({
      CategoryName: c.categoryName,
      UnitsSold: c.totalQuantity,
      Revenue: c.totalRevenue,
    }));
    exportToCSV(formatted, "category_performance", ["CategoryName", "UnitsSold", "Revenue"]);
  };

  return (
    <div className="space-y-6 animate-fade-in text-text-primary">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="heading-2">Analytics & Reports</h1>
          <p className="body-small mt-1">Review store trends, category performance, and download spreadsheets.</p>
        </div>

        {isOffline && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-100 text-amber-700 text-xs font-medium animate-pulse shrink-0 self-start sm:self-auto">
            <Database className="w-3.5 h-3.5" />
            <span>Offline Demo Mode</span>
          </div>
        )}
      </div>

      {/* Date / Filters Bar */}
      <div className="card p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-xs font-semibold text-text-tertiary uppercase flex items-center gap-1.5 mr-2">
            <Filter className="w-3.5 h-3.5" /> Filter Range:
          </span>
          {[
            { label: "Last 7 Days", value: 7 },
            { label: "Last 30 Days", value: 30 },
            { label: "Last 90 Days", value: 90 },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => setDays(opt.value)}
              className={`btn btn-xs rounded-full px-3 ${
                days === opt.value ? "btn-primary" : "btn-secondary"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Calendar className="absolute left-2.5 top-2 h-3.5 w-3.5 text-text-tertiary" />
            <input
              type="date"
              className="input text-xs pl-8 pr-2 py-1 max-w-[130px] h-8"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <span className="text-xs text-text-tertiary">to</span>
          <div className="relative">
            <Calendar className="absolute left-2.5 top-2 h-3.5 w-3.5 text-text-tertiary" />
            <input
              type="date"
              className="input text-xs pl-8 pr-2 py-1 max-w-[130px] h-8"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <button className="btn btn-secondary btn-sm h-8 flex items-center gap-1">
            <RefreshCw className="w-3.5 h-3.5" /> Run
          </button>
        </div>
      </div>

      {/* Primary Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Performance Bar Chart */}
        <div className="card p-6 lg:col-span-2 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <h3 className="heading-4 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-primary" /> Category-wise Revenue Breakdown
            </h3>
            <button
              onClick={handleExportCategories}
              className="btn btn-secondary btn-xs inline-flex items-center gap-1"
            >
              <Download className="w-3 h-3" /> Export CSV
            </button>
          </div>
          <div className="h-64 w-full flex-1">
            {!mounted || loadingCategories ? (
              <div className="w-full h-full flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activeCategories} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="categoryName" tickLine={false} style={{ fontSize: 11 }} />
                  <YAxis tickLine={false} style={{ fontSize: 11 }} />
                  <Tooltip
                    formatter={(val) => [`₹${Number(val).toLocaleString()}`, "Revenue"]}
                    contentStyle={{ borderRadius: 10, border: "1px solid #E5E7EB" }}
                  />
                  <Bar dataKey="totalRevenue" radius={[4, 4, 0, 0]}>
                    {activeCategories.map((entry: any, index: number) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Order Status Distribution Pie Chart */}
        <div className="card p-6 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <h3 className="heading-4 flex items-center gap-1.5">
              <PieIcon className="w-4 h-4 text-primary" /> Fulfillment Statuses
            </h3>
            <span className="text-[10px] uppercase font-bold text-text-tertiary">Distribution</span>
          </div>
          <div className="h-64 w-full flex flex-col items-center justify-center flex-1">
            {!mounted || loadingStatuses ? (
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            ) : (
              <>
                <div className="h-48 w-full relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={activeStatuses}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {activeStatuses.map((entry: any, index: number) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={STATUS_COLORS[entry.name] || CHART_COLORS[index % CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val) => `${val} Orders`} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[10px] text-text-tertiary uppercase font-bold">Total Orders</span>
                    <span className="text-base font-extrabold">
                      {activeStatuses.reduce((sum: number, item: any) => sum + item.value, 0).toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Legends */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs font-semibold mt-2 text-text-secondary">
                  {activeStatuses.map((item: any, idx: number) => (
                    <div key={item.name} className="flex items-center gap-1.5">
                      <div
                        className="w-2.5 h-2.5 rounded-full"
                        style={{
                          backgroundColor:
                            STATUS_COLORS[item.name] || CHART_COLORS[idx % CHART_COLORS.length],
                        }}
                      />
                      <span>
                        {item.name.toLowerCase()}: {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Detailed Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products Grid */}
        <div className="card p-6 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="heading-4 flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4 text-primary" /> Top Products Revenue
              </h3>
              <p className="text-[10px] text-text-tertiary mt-0.5">Top performing items by units sold</p>
            </div>
            <button
              onClick={handleExportProducts}
              className="btn btn-secondary btn-xs inline-flex items-center gap-1"
            >
              <Download className="w-3 h-3" /> Export CSV
            </button>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="table-invoice w-full text-left text-xs">
              <thead>
                <tr className="bg-bg-secondary border-b border-border text-[10px] uppercase font-bold text-text-secondary">
                  <th className="p-3">Rank</th>
                  <th className="p-3">Product Name</th>
                  <th className="p-3 text-right">Units Sold</th>
                  <th className="p-3 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-text-primary">
                {loadingProducts ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i}>
                      <td className="p-3"><Skeleton className="h-3 w-4" /></td>
                      <td className="p-3"><Skeleton className="h-3 w-28" /></td>
                      <td className="p-3 text-right"><Skeleton className="h-3 w-10 ml-auto" /></td>
                      <td className="p-3 text-right"><Skeleton className="h-3 w-14 ml-auto" /></td>
                    </tr>
                  ))
                ) : (
                  activeProducts.map((prod: any, idx: number) => (
                    <tr key={idx} className="hover:bg-hover-bg/30">
                      <td className="p-3 font-bold text-text-secondary">{idx + 1}</td>
                      <td className="p-3 font-semibold">{prod.productName}</td>
                      <td className="p-3 text-right font-medium">{prod.totalQuantity}</td>
                      <td className="p-3 text-right font-extrabold text-primary">
                        ₹{Number(prod.totalRevenue).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Category Table Breakdown */}
        <div className="card p-6 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="heading-4 flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-primary" /> Category-wise performance
              </h3>
              <p className="text-[10px] text-text-tertiary mt-0.5">Performance indices grouped by category</p>
            </div>
            <button
              onClick={handleExportCategories}
              className="btn btn-secondary btn-xs inline-flex items-center gap-1"
            >
              <Download className="w-3 h-3" /> Export CSV
            </button>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="table-invoice w-full text-left text-xs">
              <thead>
                <tr className="bg-bg-secondary border-b border-border text-[10px] uppercase font-bold text-text-secondary">
                  <th className="p-3">Category Name</th>
                  <th className="p-3 text-right">Units Sold</th>
                  <th className="p-3 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-text-primary">
                {loadingCategories ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i}>
                      <td className="p-3"><Skeleton className="h-3 w-28" /></td>
                      <td className="p-3 text-right"><Skeleton className="h-3 w-10 ml-auto" /></td>
                      <td className="p-3 text-right"><Skeleton className="h-3 w-14 ml-auto" /></td>
                    </tr>
                  ))
                ) : (
                  activeCategories.map((cat: any, idx: number) => (
                    <tr key={idx} className="hover:bg-hover-bg/30">
                      <td className="p-3 font-semibold">{cat.categoryName}</td>
                      <td className="p-3 text-right font-medium">{cat.totalQuantity}</td>
                      <td className="p-3 text-right font-extrabold text-primary">
                        ₹{Number(cat.totalRevenue).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Downloader Section */}
      <div className="card p-6 bg-gradient-to-r from-bg-secondary to-bg-tertiary border border-border">
        <h3 className="heading-4 mb-3 flex items-center gap-1.5">
          <FileSpreadsheet className="w-4.5 h-4.5 text-primary" /> Spreadsheets Bulk Downloader
        </h3>
        <p className="text-xs text-text-secondary mb-4">
          Export transactional lists in standard CSV formats to compile statements or run tax compliance calculations.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExportSales}
            className="btn btn-secondary btn-sm flex items-center gap-1.5 bg-white shadow-xs"
          >
            <Download className="w-3.5 h-3.5" /> Export Sales Trend
          </button>
          <button
            onClick={handleExportProducts}
            className="btn btn-secondary btn-sm flex items-center gap-1.5 bg-white shadow-xs"
          >
            <Download className="w-3.5 h-3.5" /> Export Products Sales
          </button>
          <button
            onClick={handleExportCategories}
            className="btn btn-secondary btn-sm flex items-center gap-1.5 bg-white shadow-xs"
          >
            <Download className="w-3.5 h-3.5" /> Export Categories Performance
          </button>
        </div>
      </div>
    </div>
  );
}
