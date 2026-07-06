"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { apiClient } from "@/lib/api-client";
import { 
  Search, AlertTriangle, ArrowUpDown, Plus, Package, 
  X, Loader2, History, ClipboardList, CheckCircle, Database
} from "lucide-react";

// Mock Fallbacks
const MOCK_INVENTORY = [
  { id: "1", name: "10cm Color Sparklers (Box of 10)", sku: "SPK-001", category: { name: "Sparklers" }, stockQuantity: 500, lowStockThreshold: 50, price: 50 },
  { id: "2", name: "Sky Shot 7 in 1", sku: "AER-001", category: { name: "Aerial Shots" }, stockQuantity: 8, lowStockThreshold: 20, price: 850 },
  { id: "3", name: "Ground Chakra Supreme", sku: "GRD-001", category: { name: "Ground Spinners" }, stockQuantity: 400, lowStockThreshold: 50, price: 320 },
  { id: "4", name: "Flower Pot Supreme", sku: "FLW-001", category: { name: "Flower Pots" }, stockQuantity: 3, lowStockThreshold: 30, price: 280 },
];

const MOCK_HISTORY = [
  { id: "101", createdAt: "2026-06-20T10:00:00.000Z", type: "IN", quantity: 200, referenceType: "MANUAL", notes: "Stock replenishment", creator: { name: "Admin" } },
  { id: "102", createdAt: "2026-06-21T09:30:00.000Z", type: "OUT", quantity: 5, referenceType: "POS_SALE", notes: "POS sale POS-20260621", creator: null },
];

export default function AdminInventoryPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [showLowOnly, setShowLowOnly] = useState(false);
  const [page, setPage] = useState(1);
  const limit = 10;

  // Modals state
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [historyProductId, setHistoryProductId] = useState<string | null>(null);
  const [historyPage, setHistoryPage] = useState(1);

  // Adjustment Form State
  const [selectedProductId, setSelectedProductId] = useState("");
  const [adjustType, setAdjustType] = useState<"IN" | "ADJUSTMENT">("IN");
  const [adjustQty, setAdjustQty] = useState(1);
  const [adjustNotes, setAdjustNotes] = useState("");

  // Queries
  const { data: stockData, isLoading: loadingStock, isError: errorStock } = useQuery({
    queryKey: ["admin", "inventory-overview", page, search, showLowOnly],
    queryFn: () => 
      apiClient.get<any>("/inventory", {
        params: {
          page,
          limit,
          search: search || undefined,
          lowStockOnly: showLowOnly ? true : undefined,
        }
      }),
    retry: false,
  });

  const { data: lowStockCountData } = useQuery({
    queryKey: ["admin", "low-stock-alert-count"],
    queryFn: () => apiClient.get<any>("/inventory/low-stock-count"),
    retry: false,
  });

  const { data: productsListData } = useQuery({
    queryKey: ["admin", "inventory-products-list"],
    queryFn: () => apiClient.get<any>("/products", { params: { limit: 100 } }),
    enabled: isAdjustModalOpen,
    retry: false,
  });

  const { data: historyData, isLoading: loadingHistory } = useQuery({
    queryKey: ["admin", "inventory-history", historyProductId, historyPage],
    queryFn: () => apiClient.get<any>(`/inventory/product/${historyProductId}`, {
      params: {
        page: historyPage,
        limit: 5,
      }
    }),
    enabled: !!historyProductId,
    retry: false,
  });

  // Mutations
  const adjustStockMutation = useMutation({
    mutationFn: (data: any) => apiClient.post("/inventory/adjust", data),
    onMutate: () => {
      return { toastId: toast.loading("Posting inventory stock adjustment...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Inventory stock adjusted successfully!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "inventory-overview"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "low-stock-alert-count"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard-metrics"] });
      setIsAdjustModalOpen(false);
      resetAdjustForm();
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to adjust inventory stock", { id: context?.toastId });
    }
  });

  const activeStock = stockData?.data || MOCK_INVENTORY;
  const totalCount = stockData?.meta?.totalItems || activeStock.length;
  const lowStockCount = lowStockCountData?.lowStockCount ?? activeStock.filter((item: any) => item.stockQuantity <= item.lowStockThreshold).length;
  const outOfStockCount = activeStock.filter((item: any) => item.stockQuantity === 0).length;
  const totalValue = activeStock.reduce((sum: number, item: any) => sum + Number(item.stockQuantity) * Number(item.price), 0);
  const productsList = productsListData?.data || activeStock;
  
  const historyResponse = historyData || {
    product: activeStock.find((p: any) => p.id === historyProductId),
    data: MOCK_HISTORY,
    meta: { totalItems: MOCK_HISTORY.length }
  };

  const resetAdjustForm = () => {
    setSelectedProductId("");
    setAdjustType("IN");
    setAdjustQty(1);
    setAdjustNotes("");
  };

  const handleOpenAdjust = () => {
    resetAdjustForm();
    if (productsList.length > 0) {
      setSelectedProductId(productsList[0].id);
    }
    setIsAdjustModalOpen(true);
  };

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId) return;

    adjustStockMutation.mutate({
      productId: selectedProductId,
      type: adjustType,
      quantity: adjustType === "ADJUSTMENT" ? adjustQty : adjustQty, // Service handles signs based on type, wait: service takes positive/negative quantity for adjustment!
      // Wait, let's verify NestJS adjustStock logic:
      // if data.type === 'IN', it increments by data.quantity.
      // if data.type === 'ADJUSTMENT', it increments by data.quantity (which can be positive or negative).
      // So if the cashier chooses ADJUSTMENT, we should allow them to specify if they are adding or removing. Let's make the input allow negative values, or let them select a direction (Add / Remove) and set the sign of the quantity appropriately.
      // That's much cleaner!
      notes: adjustNotes || undefined,
    });
  };

  const isOffline = errorStock;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="heading-2 flex items-center gap-2">
            <Package className="w-6 h-6 text-primary" /> Inventory Manager
          </h1>
          <p className="body-small mt-1">Track catalog stock levels, view adjustment audits, and update inventory counts.</p>
        </div>
        <div className="flex gap-2">
          {isOffline && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-100 text-amber-700 text-xs font-semibold animate-pulse shrink-0">
              <Database className="w-3.5 h-3.5" />
              <span>Offline Demo Mode</span>
            </div>
          )}
          <button onClick={handleOpenAdjust} className="btn btn-primary btn-sm flex items-center cursor-pointer">
            <Plus className="w-4 h-4 mr-1" /> Stock Adjustment
          </button>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4 hover:shadow-sm transition-all">
          <p className="text-2xl font-bold text-text-primary">{totalCount}</p>
          <p className="text-xs text-text-secondary mt-1 font-medium">Total Products Listed</p>
        </div>
        <div className="card p-4 border-l-4 border-l-red-500 hover:shadow-sm transition-all">
          <p className="text-2xl font-bold text-red-500">{lowStockCount}</p>
          <p className="text-xs text-text-secondary mt-1 font-medium">Low Stock Alerts</p>
        </div>
        <div className="card p-4 border-l-4 border-l-orange-500 hover:shadow-sm transition-all">
          <p className="text-2xl font-bold text-orange-500">{outOfStockCount}</p>
          <p className="text-xs text-text-secondary mt-1 font-medium">Out of Stock</p>
        </div>
        <div className="card p-4 hover:shadow-sm transition-all">
          <p className="text-2xl font-bold text-text-primary">₹{totalValue.toLocaleString("en-IN")}</p>
          <p className="text-xs text-text-secondary mt-1 font-medium">Current Inventory Value</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3 items-center">
        <div className="input-icon-wrapper flex-1 w-full">
          <Search className="input-icon" />
          <input 
            type="text" 
            placeholder="Search products by name or SKU..." 
            className="input w-full text-sm" 
            value={search} 
            onChange={(e) => { setSearch(e.target.value); setPage(1); }} 
          />
        </div>
        <label className="flex items-center gap-2 cursor-pointer text-sm select-none shrink-0 font-medium text-text-secondary">
          <input 
            type="checkbox" 
            checked={showLowOnly} 
            onChange={(e) => { setShowLowOnly(e.target.checked); setPage(1); }} 
            className="rounded border-border text-primary focus:ring-primary w-4 h-4" 
          />
          <AlertTriangle className="w-4 h-4 text-warning" /> 
          <span>Filter Low stock alerts only</span>
        </label>
      </div>

      {/* Stock Levels Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-bg-secondary border-b border-border text-xs text-text-secondary font-semibold uppercase tracking-wider">
                <th className="text-left px-4 py-3">Product Catalog Details</th>
                <th className="text-left px-4 py-3">SKU</th>
                <th className="text-left px-4 py-3">Category</th>
                <th className="text-right px-4 py-3">Current Stock</th>
                <th className="text-right px-4 py-3">Low Threshold</th>
                <th className="text-center px-4 py-3">Status</th>
                <th className="text-center px-4 py-3 w-28">Audits</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loadingStock ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-4 py-4"><div className="h-5 bg-bg-tertiary rounded w-48" /></td>
                    <td className="px-4 py-4"><div className="h-4 bg-bg-tertiary rounded w-16" /></td>
                    <td className="px-4 py-4"><div className="h-4 bg-bg-tertiary rounded w-20" /></td>
                    <td className="px-4 py-4"><div className="h-4 bg-bg-tertiary rounded w-12 ml-auto" /></td>
                    <td className="px-4 py-4"><div className="h-4 bg-bg-tertiary rounded w-12 ml-auto" /></td>
                    <td className="px-4 py-4"><div className="h-5 bg-bg-tertiary rounded w-16 mx-auto" /></td>
                    <td className="px-4 py-4"><div className="h-6 bg-bg-tertiary rounded w-8 mx-auto" /></td>
                  </tr>
                ))
              ) : activeStock.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-text-secondary font-medium">
                    No matching inventory products found.
                  </td>
                </tr>
              ) : (
                activeStock.map((item: any) => {
                  const isLow = item.stockQuantity <= item.lowStockThreshold;
                  const isOut = item.stockQuantity === 0;
                  return (
                    <tr key={item.id} className={`hover:bg-bg-secondary/30 transition-colors ${isLow ? 'bg-red-50/20' : ''}`}>
                      <td className="px-4 py-3 font-semibold text-text-primary">{item.name}</td>
                      <td className="px-4 py-3 text-text-secondary font-mono">{item.sku || "N/A"}</td>
                      <td className="px-4 py-3 text-text-secondary">{item.category?.name || "General"}</td>
                      <td className="px-4 py-3 text-right">
                        <span className={`font-bold ${isOut ? 'text-red-600 text-base' : isLow ? 'text-orange-500 font-extrabold' : 'text-text-primary'}`}>
                          {item.stockQuantity}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-text-tertiary">{item.lowStockThreshold}</td>
                      <td className="px-4 py-3 text-center">
                        {isOut ? (
                          <span className="badge badge-error">Out of Stock</span>
                        ) : isLow ? (
                          <span className="badge badge-warning inline-flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> Reorder
                          </span>
                        ) : (
                          <span className="badge badge-success">Sufficient</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => { setHistoryProductId(item.id); setHistoryPage(1); }}
                          className="p-1.5 text-text-secondary hover:text-primary rounded-md hover:bg-bg-secondary transition-colors"
                          title="View Transaction Logs"
                        >
                          <History className="w-4.5 h-4.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-border bg-bg-secondary flex items-center justify-between">
          <p className="text-xs text-text-secondary">
            Showing {activeStock.length} of {totalCount} items
          </p>
          <div className="flex gap-2">
            <button 
              className="btn btn-ghost btn-xs border border-border px-2"
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
            >
              Previous
            </button>
            <button 
              className="btn btn-ghost btn-xs border border-border px-2"
              disabled={activeStock.length < limit}
              onClick={() => setPage(p => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Manual Stock Adjustment Dialog */}
      {isAdjustModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-fade-in">
          <div className="card max-w-md w-full p-6 relative">
            <button 
              onClick={() => setIsAdjustModalOpen(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg text-text-secondary hover:text-text-primary hover:bg-hover-bg"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="heading-3 mb-6 flex items-center gap-1.5">
              <ClipboardList className="w-5 h-5 text-primary" /> Stock Adjustment
            </h2>

            <form onSubmit={handleAdjustSubmit} className="space-y-4">
              {/* Product */}
              <div>
                <label className="text-xs font-semibold text-text-primary mb-1 block">Select Product</label>
                <select
                  required
                  className="input text-sm w-full"
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                >
                  <option value="" disabled>Select product to adjust</option>
                  {productsList.map((p: any) => (
                    <option key={p.id} value={p.id}>{p.name} (Stock: {p.stockQuantity})</option>
                  ))}
                </select>
              </div>

              {/* Adjust Type */}
              <div>
                <label className="text-xs font-semibold text-text-primary mb-1 block">Adjustment Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdjustType("IN")}
                    className={`btn btn-sm ${adjustType === "IN" ? "btn-primary" : "btn-secondary"}`}
                  >
                    Receive Stock (IN)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustType("ADJUSTMENT")}
                    className={`btn btn-sm ${adjustType === "ADJUSTMENT" ? "btn-primary" : "btn-secondary"}`}
                  >
                    Correction (ADJ)
                  </button>
                </div>
              </div>

              {/* Quantity */}
              <div>
                <label className="text-xs font-semibold text-text-primary mb-1 block">
                  {adjustType === "IN" ? "Quantity to Add" : "Adjustment Quantity (use negative for reductions)"}
                </label>
                <input
                  type="number"
                  required
                  className="input text-sm w-full font-bold"
                  value={adjustQty}
                  onChange={(e) => setAdjustQty(parseInt(e.target.value) || 0)}
                  min={adjustType === "IN" ? 1 : -100000}
                  max={100000}
                />
              </div>

              {/* Notes */}
              <div>
                <label className="text-xs font-semibold text-text-primary mb-1 block">Reason / Audit Notes</label>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={200}
                  className="input text-sm w-full"
                  placeholder="e.g. Diwali batch arrival, Damaged box correction..."
                  value={adjustNotes}
                  onChange={(e) => setAdjustNotes(e.target.value)}
                />
              </div>

              {/* Submit Actions */}
              <div className="flex justify-end gap-2.5 pt-4 border-t border-border mt-6">
                <button type="button" onClick={() => setIsAdjustModalOpen(false)} className="btn btn-ghost btn-sm">Cancel</button>
                <button 
                  type="submit" 
                  className="btn btn-primary btn-sm cursor-pointer"
                  disabled={adjustStockMutation.isPending}
                >
                  {adjustStockMutation.isPending ? "Updating..." : "Post Adjustment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Product History Slide-out Drawer */}
      {historyProductId && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 animate-fade-in">
          <div className="w-full max-w-lg bg-white h-full shadow-xl flex flex-col animate-slide-in relative">
            <button 
              onClick={() => setHistoryProductId(null)}
              className="absolute left-4 top-4 p-1.5 rounded-lg text-text-secondary hover:text-text-primary hover:bg-hover-bg"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="px-6 py-5 border-b border-border bg-bg-secondary">
              <div className="ml-8">
                <h3 className="heading-4 text-text-primary">{historyResponse.product?.name}</h3>
                <p className="text-xs text-text-tertiary mt-0.5">SKU: {historyResponse.product?.sku} • History Audits Log</p>
              </div>
            </div>

            {/* Logs list */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {loadingHistory ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="animate-pulse flex items-center justify-between py-2 border-b border-border-light">
                    <div className="space-y-1.5">
                      <div className="h-4 bg-bg-tertiary rounded w-20" />
                      <div className="h-3 bg-bg-tertiary rounded w-32" />
                    </div>
                    <div className="h-5 bg-bg-tertiary rounded w-8" />
                  </div>
                ))
              ) : historyResponse.data?.length === 0 ? (
                <p className="text-sm text-text-tertiary text-center py-8">No inventory movements recorded yet for this product.</p>
              ) : (
                <div className="divide-y divide-border border border-border rounded-xl overflow-hidden bg-bg-secondary/10">
                  {historyResponse.data.map((tx: any) => {
                    const date = new Date(tx.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
                    const isIncrease = tx.type === "IN" || (tx.type === "ADJUSTMENT" && tx.quantity > 0);
                    
                    return (
                      <div key={tx.id} className="p-3.5 flex justify-between items-start hover:bg-hover-bg/30 text-xs">
                        <div className="space-y-0.5">
                          <p className="font-semibold text-text-primary">{tx.notes || "Stock movement"}</p>
                          <p className="text-[10px] text-text-tertiary">
                            {date} • Ref: {tx.referenceType} {tx.referenceId ? `(${tx.referenceId.substring(0, 8)}...)` : ""}
                          </p>
                          {tx.creator && (
                            <p className="text-[9px] text-text-tertiary font-medium">Logged by: {tx.creator.name}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <span className={`font-bold text-sm ${isIncrease ? "text-emerald-600" : "text-rose-600"}`}>
                            {isIncrease ? "+" : "-"}{Math.abs(tx.quantity)}
                          </span>
                          <span className="block text-[8px] font-semibold text-text-tertiary uppercase mt-0.5">
                            {tx.type}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Drawer Footer pagination */}
            <div className="px-6 py-4 border-t border-border bg-bg-secondary flex justify-between items-center shrink-0">
              <span className="text-[10px] font-bold text-text-secondary uppercase">Logs Page {historyPage}</span>
              <div className="flex gap-2">
                <button
                  disabled={historyPage === 1}
                  onClick={() => setHistoryPage(p => p - 1)}
                  className="btn btn-ghost btn-xs border border-border px-1.5"
                >
                  Prev
                </button>
                <button
                  disabled={(historyResponse.data?.length || 0) < 5}
                  onClick={() => setHistoryPage(p => p + 1)}
                  className="btn btn-ghost btn-xs border border-border px-1.5"
                >
                  Next
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
