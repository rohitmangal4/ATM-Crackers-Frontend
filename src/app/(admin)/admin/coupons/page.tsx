"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { apiClient } from "@/lib/api-client";
import {
  Tag,
  Search,
  Plus,
  Trash2,
  Edit2,
  Calendar,
  X,
  Loader2,
  Database,
  Ticket,
  Percent,
  Coins,
  Gauge,
} from "lucide-react";

// Mock Fallbacks
const MOCK_COUPONS: any[] = [
  {
    id: "1",
    code: "WELCOME50",
    discountType: "FIXED",
    discountValue: 50,
    minOrderValue: 500,
    maxDiscount: null,
    usageLimit: 100,
    usedCount: 15,
    startDate: "2026-01-01T00:00:00.000Z",
    endDate: "2026-12-31T23:59:59.000Z",
    isActive: true,
  },
  {
    id: "2",
    code: "FESTIVE10",
    discountType: "PERCENT",
    discountValue: 10,
    minOrderValue: 1000,
    maxDiscount: 300,
    usageLimit: null,
    usedCount: 42,
    startDate: "2026-06-01T00:00:00.000Z",
    endDate: "2026-11-30T23:59:59.000Z",
    isActive: true,
  },
];

export default function AdminCouponsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;

  // Modal & form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<any | null>(null);
  const [formData, setFormData] = useState({
    code: "",
    discountType: "PERCENT", // PERCENT, FIXED
    discountValue: 10,
    minOrderValue: 0,
    maxDiscount: "",
    usageLimit: "",
    startDate: "",
    endDate: "",
    isActive: true,
  });

  // Queries
  const { data: couponsData, isLoading: loadingCoupons, isError: couponsError } = useQuery({
    queryKey: ["admin", "coupons", page, search],
    queryFn: () =>
      apiClient.get<any>("/coupons", {
        params: { page, limit, search: search || undefined },
      }),
    retry: false,
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: any) => apiClient.post("/coupons", data),
    onMutate: () => {
      return { toastId: toast.loading("Creating coupon...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Coupon created successfully!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "coupons"] });
      setIsModalOpen(false);
      resetForm();
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to create coupon", { id: context?.toastId });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiClient.put(`/coupons/${id}`, data),
    onMutate: () => {
      return { toastId: toast.loading("Saving coupon changes...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Coupon updated successfully!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "coupons"] });
      setIsModalOpen(false);
      resetForm();
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to update coupon", { id: context?.toastId });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/coupons/${id}`),
    onMutate: () => {
      return { toastId: toast.loading("Deleting coupon...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Coupon deleted successfully!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "coupons"] });
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to delete coupon", { id: context?.toastId });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (id: string) => apiClient.patch(`/coupons/${id}/toggle`),
    onMutate: () => {
      return { toastId: toast.loading("Updating coupon status...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Coupon status updated successfully!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "coupons"] });
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to toggle status", { id: context?.toastId });
    },
  });

  const activeCoupons = couponsData?.data || MOCK_COUPONS;
  const isOffline = couponsError || !couponsData;

  const resetForm = () => {
    setFormData({
      code: "",
      discountType: "PERCENT",
      discountValue: 10,
      minOrderValue: 0,
      maxDiscount: "",
      usageLimit: "",
      startDate: "",
      endDate: "",
      isActive: true,
    });
    setEditingCoupon(null);
  };

  const handleEditClick = (coupon: any) => {
    setEditingCoupon(coupon);
    setFormData({
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: Number(coupon.discountValue),
      minOrderValue: Number(coupon.minOrderValue),
      maxDiscount: coupon.maxDiscount !== null ? String(coupon.maxDiscount) : "",
      usageLimit: coupon.usageLimit !== null ? String(coupon.usageLimit) : "",
      startDate: coupon.startDate ? coupon.startDate.substring(0, 16) : "",
      endDate: coupon.endDate ? coupon.endDate.substring(0, 16) : "",
      isActive: coupon.isActive,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code || !formData.startDate || !formData.endDate) {
      alert("Please fill in all required fields");
      return;
    }

    const payload = {
      ...formData,
      code: formData.code.toUpperCase().replace(/\s+/g, ""),
      discountValue: Number(formData.discountValue),
      minOrderValue: Number(formData.minOrderValue),
      maxDiscount: formData.discountType === "PERCENT" && formData.maxDiscount ? Number(formData.maxDiscount) : null,
      usageLimit: formData.usageLimit ? Number(formData.usageLimit) : null,
      startDate: new Date(formData.startDate).toISOString(),
      endDate: new Date(formData.endDate).toISOString(),
    };

    if (isOffline) {
      // Offline fallback saving
      if (editingCoupon) {
        const index = MOCK_COUPONS.findIndex((c) => c.id === editingCoupon.id);
        if (index > -1) MOCK_COUPONS[index] = { ...editingCoupon, ...payload };
        toast.success("Coupon saved (offline mode)");
      } else {
        MOCK_COUPONS.push({
          id: String(Date.now()),
          usedCount: 0,
          ...payload,
        });
        toast.success("Coupon created (offline mode)");
      }
      setIsModalOpen(false);
      resetForm();
      return;
    }

    if (editingCoupon) {
      updateMutation.mutate({ id: editingCoupon.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleDelete = (id: string) => {
    if (!confirm("Are you sure you want to delete this coupon?")) return;
    if (isOffline) {
      const index = MOCK_COUPONS.findIndex((c) => c.id === id);
      if (index > -1) MOCK_COUPONS.splice(index, 1);
      queryClient.invalidateQueries({ queryKey: ["admin", "coupons"] });
      toast.success("Coupon deleted (offline mode)");
      return;
    }
    deleteMutation.mutate(id);
  };

  const handleToggleActive = (id: string) => {
    if (isOffline) {
      const index = MOCK_COUPONS.findIndex((c) => c.id === id);
      if (index > -1) {
        MOCK_COUPONS[index].isActive = !MOCK_COUPONS[index].isActive;
        toast.success(`Coupon status set to ${MOCK_COUPONS[index].isActive ? "active" : "inactive"} (offline mode)`);
      }
      queryClient.invalidateQueries({ queryKey: ["admin", "coupons"] });
      return;
    }
    toggleMutation.mutate(id);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {isOffline && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl flex items-center gap-3">
          <Database className="w-5 h-5 text-amber-600 shrink-0" />
          <div>
            <p className="text-sm font-semibold">Offline / Demo Mode</p>
            <p className="text-xs text-amber-700 mt-0.5">
              API server is offline. Operations will run in local fallback state.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="heading-2">Coupons & Promo Codes</h1>
          <p className="body-small mt-1">Manage user-redeemable percentage or flat discount coupon codes</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="btn btn-primary btn-sm flex items-center gap-1 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add Promo Coupon
        </button>
      </div>

      {/* Filter Bar */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="input-icon-wrapper flex-1">
          <Search className="input-icon" />
          <input
            placeholder="Search coupons by code..."
            className="input w-full uppercase"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Coupons Table */}
      {loadingCoupons ? (
        <div className="flex flex-col items-center justify-center min-h-[250px] gap-2">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm font-medium text-text-secondary">Retrieving coupon codes...</p>
        </div>
      ) : activeCoupons.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-12 h-12 rounded-xl bg-soft-red flex items-center justify-center mx-auto mb-4">
            <Ticket className="w-6 h-6 text-primary" />
          </div>
          <h3 className="heading-4 mb-1">No Coupons Found</h3>
          <p className="body-small max-w-sm mx-auto mb-6">
            Generate promotional codes to drive checkout and POS sale incentives.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn btn-primary btn-sm inline-flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Create First Coupon
          </button>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table-invoice w-full text-left">
              <thead>
                <tr className="bg-bg-secondary border-b border-border text-xs uppercase text-text-secondary font-bold">
                  <th className="p-4">Coupon Code</th>
                  <th className="p-4">Discount Value</th>
                  <th className="p-4">Minimum Order</th>
                  <th className="p-4">Redemptions</th>
                  <th className="p-4">Validity</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm text-text-primary">
                {activeCoupons.map((coupon: any) => {
                  const now = new Date();
                  const isExpired = new Date(coupon.endDate) < now;
                  const isUpcoming = new Date(coupon.startDate) > now;
                  const isOverlimit = coupon.usageLimit && coupon.usedCount >= coupon.usageLimit;
                  const isLive = coupon.isActive && !isExpired && !isUpcoming && !isOverlimit;

                  return (
                    <tr key={coupon.id} className="hover:bg-hover-bg transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-1.5 font-extrabold tracking-wider text-text-primary uppercase text-sm">
                          <Ticket className="w-3.5 h-3.5 text-primary" />
                          {coupon.code}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1 font-semibold text-text-primary">
                          {coupon.discountType === "PERCENT" ? (
                            <>
                              <Percent className="w-3.5 h-3.5 text-text-tertiary" />
                              <span>{coupon.discountValue}%</span>
                              {coupon.maxDiscount && (
                                <span className="text-xs text-text-tertiary font-normal">
                                  (Max ₹{coupon.maxDiscount})
                                </span>
                              )}
                            </>
                          ) : (
                            <>
                              <Coins className="w-3.5 h-3.5 text-text-tertiary" />
                              <span>₹{coupon.discountValue}</span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-text-secondary font-medium">
                        {Number(coupon.minOrderValue) > 0 ? `₹${coupon.minOrderValue}` : "No minimum"}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1 text-xs text-text-secondary">
                          <Gauge className="w-3.5 h-3.5 text-text-tertiary" />
                          <span>
                            {coupon.usedCount} / {coupon.usageLimit ?? "∞"}
                          </span>
                        </div>
                        {coupon.usageLimit && (
                          <div className="w-20 bg-bg-tertiary h-1 rounded-full overflow-hidden mt-1.5">
                            <div
                              className="bg-primary h-full"
                              style={{
                                width: `${Math.min(100, (coupon.usedCount / coupon.usageLimit) * 100)}%`,
                              }}
                            />
                          </div>
                        )}
                      </td>
                      <td className="p-4 text-xs text-text-secondary">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-text-tertiary" />
                          <span>
                            {new Date(coupon.startDate).toLocaleDateString()} -{" "}
                            {new Date(coupon.endDate).toLocaleDateString()}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggleActive(coupon.id)}
                            className={`w-9 h-5 rounded-full transition-colors relative shrink-0 ${
                              coupon.isActive ? "bg-primary" : "bg-gray-300"
                            }`}
                          >
                            <div
                              className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${
                                coupon.isActive ? "translate-x-4.5" : "translate-x-0.5"
                              }`}
                            />
                          </button>
                          <span
                            className={`text-xs font-bold ${
                              isLive
                                ? "text-success"
                                : isExpired
                                ? "text-red-500"
                                : isOverlimit
                                ? "text-red-500"
                                : "text-amber-500"
                            }`}
                          >
                            {isLive
                              ? "Live"
                              : isExpired
                              ? "Expired"
                              : isOverlimit
                              ? "Limit Reached"
                              : "Scheduled"}
                          </span>
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEditClick(coupon)}
                            className="p-1.5 hover:bg-bg-tertiary rounded-lg text-text-secondary transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(coupon.id)}
                            className="p-1.5 hover:bg-soft-red rounded-lg text-primary transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-lg max-w-lg w-full max-h-[90vh] overflow-y-auto animate-scale-up">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h2 className="heading-4 flex items-center gap-1.5">
                <Ticket className="w-5 h-5 text-primary" />
                {editingCoupon ? "Edit Promo Coupon" : "Add Promo Coupon"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 hover:bg-bg-secondary rounded-lg"
              >
                <X className="w-5 h-5 text-text-tertiary" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="text-sm font-semibold text-text-primary block mb-1">
                  Coupon Code *
                </label>
                <input
                  required
                  minLength={3}
                  maxLength={15}
                  pattern="[A-Za-z0-9]+"
                  title="Code must be alphanumeric and contain no spaces."
                  placeholder="e.g. FESTIVE20"
                  className="input w-full uppercase"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                />
                <p className="text-[10px] text-text-tertiary mt-1">
                  No spaces, alphanumeric, 3-15 chars (e.g. PROMO50). Used on checkout.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-text-primary block mb-1">
                    Discount Type
                  </label>
                  <select
                    className="input w-full"
                    value={formData.discountType}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        discountType: e.target.value,
                        maxDiscount: e.target.value === "FIXED" ? "" : formData.maxDiscount,
                      })
                    }
                  >
                    <option value="PERCENT">Percent (%)</option>
                    <option value="FIXED">Flat (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-semibold text-text-primary block mb-1">
                    Discount Value *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={formData.discountType === "PERCENT" ? 100 : 100000}
                    required
                    className="input w-full"
                    value={formData.discountValue}
                    onChange={(e) =>
                      setFormData({ ...formData, discountValue: Number(e.target.value) })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-text-primary block mb-1">
                    Min Order Value (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={1000000}
                    className="input w-full"
                    value={formData.minOrderValue}
                    onChange={(e) =>
                      setFormData({ ...formData, minOrderValue: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-text-primary block mb-1">
                    Max Discount (₹) {formData.discountType === "FIXED" && "(N/A)"}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100000}
                    disabled={formData.discountType === "FIXED"}
                    placeholder="e.g. 500"
                    className="input w-full disabled:opacity-50"
                    value={formData.maxDiscount}
                    onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-text-primary block mb-1">
                  Usage Limit (Total across all users)
                </label>
                <input
                  type="number"
                  min={1}
                  max={1000000}
                  placeholder="e.g. 500 (leave blank for unlimited)"
                  className="input w-full"
                  value={formData.usageLimit}
                  onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-text-primary block mb-1">
                    Start Date & Time *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    className="input w-full"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-text-primary block mb-1">
                    End Date & Time *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    className="input w-full"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, isActive: !formData.isActive })}
                  className={`w-9 h-5 rounded-full transition-colors relative shrink-0 ${
                    formData.isActive ? "bg-primary" : "bg-gray-300"
                  }`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${
                      formData.isActive ? "translate-x-4.5" : "translate-x-0.5"
                    }`}
                  />
                </button>
                <span className="text-sm text-text-secondary">Enable immediately (Active)</span>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-border mt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn btn-secondary btn-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="btn btn-primary btn-sm flex items-center gap-1"
                >
                  {(createMutation.isPending || updateMutation.isPending) && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  {editingCoupon ? "Save Coupon" : "Add Coupon"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
