"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { apiClient } from "@/lib/api-client";
import {
  Percent,
  Search,
  Plus,
  Trash2,
  Edit2,
  Calendar,
  X,
  Loader2,
  CheckCircle,
  Database,
  Tag,
  ShoppingBag,
} from "lucide-react";

// Mock Fallbacks
const MOCK_OFFERS: any[] = [
  {
    id: "1",
    title: "Diwali Dhamaka Sparklers Offer",
    description: "Flat 20% discount on all items in the Sparklers category.",
    discountPercent: 20,
    applicableType: "CATEGORY",
    applicableId: "1",
    startDate: "2026-10-01T00:00:00.000Z",
    endDate: "2026-11-15T00:00:00.000Z",
    isActive: true,
  },
  {
    id: "2",
    title: "Sky Shot Mega Deal",
    description: "Special 15% discount on the flagship Sky Shot 7 in 1 product.",
    discountPercent: 15,
    applicableType: "PRODUCT",
    applicableId: "3",
    startDate: "2026-06-01T00:00:00.000Z",
    endDate: "2026-07-31T00:00:00.000Z",
    isActive: true,
  },
];

const MOCK_PRODUCTS = [
  { id: "3", name: "Sky Shot 7 in 1" },
  { id: "9", name: "Sparkle Deluxe Gift Box" },
];

const MOCK_CATEGORIES = [
  { id: "1", name: "Sparklers" },
  { id: "5", name: "Gift Boxes" },
];

export default function AdminOffersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;

  // Modal & form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState<any | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    discountPercent: 10,
    applicableType: "ALL", // ALL, CATEGORY, PRODUCT
    applicableId: "",
    startDate: "",
    endDate: "",
    isActive: true,
  });

  // Queries
  const { data: offersData, isLoading: loadingOffers, isError: offersError } = useQuery({
    queryKey: ["admin", "offers", page, search],
    queryFn: () =>
      apiClient.get<any>("/offers", {
        params: { page, limit, search: search || undefined },
      }),
    retry: false,
  });

  const { data: productsData } = useQuery({
    queryKey: ["admin", "offers-products"],
    queryFn: () => apiClient.get<any>("/products", { params: { limit: 100 } }),
    retry: false,
  });

  const { data: categoriesData } = useQuery({
    queryKey: ["admin", "offers-categories"],
    queryFn: () => apiClient.get<any>("/categories"),
    retry: false,
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: any) => apiClient.post("/offers", data),
    onMutate: () => {
      return { toastId: toast.loading("Creating campaign offer...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Offer campaign created successfully!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "offers"] });
      setIsModalOpen(false);
      resetForm();
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to create offer", { id: context?.toastId });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiClient.put(`/offers/${id}`, data),
    onMutate: () => {
      return { toastId: toast.loading("Saving offer changes...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Offer campaign updated successfully!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "offers"] });
      setIsModalOpen(false);
      resetForm();
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to update offer", { id: context?.toastId });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/offers/${id}`),
    onMutate: () => {
      return { toastId: toast.loading("Deleting offer...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Offer campaign deleted successfully!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "offers"] });
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to delete offer", { id: context?.toastId });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (id: string) => apiClient.patch(`/offers/${id}/toggle`),
    onMutate: () => {
      return { toastId: toast.loading("Updating offer active status...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Offer active status updated!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "offers"] });
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to update status", { id: context?.toastId });
    },
  });

  const activeOffers = offersData?.data || MOCK_OFFERS;
  const products = productsData?.data || MOCK_PRODUCTS;
  const categories = categoriesData || MOCK_CATEGORIES;
  const isOffline = offersError || !offersData;

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      discountPercent: 10,
      applicableType: "ALL",
      applicableId: "",
      startDate: "",
      endDate: "",
      isActive: true,
    });
    setEditingOffer(null);
  };

  const handleEditClick = (offer: any) => {
    setEditingOffer(offer);
    setFormData({
      title: offer.title,
      description: offer.description || "",
      discountPercent: Number(offer.discountPercent),
      applicableType: offer.applicableType,
      applicableId: offer.applicableId || "",
      startDate: offer.startDate ? offer.startDate.substring(0, 16) : "",
      endDate: offer.endDate ? offer.endDate.substring(0, 16) : "",
      isActive: offer.isActive,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.startDate || !formData.endDate) {
      alert("Please fill in all required fields");
      return;
    }

    const payload = {
      ...formData,
      discountPercent: Number(formData.discountPercent),
      applicableId: formData.applicableType === "ALL" ? null : formData.applicableId || null,
      startDate: new Date(formData.startDate).toISOString(),
      endDate: new Date(formData.endDate).toISOString(),
    };

    if (isOffline) {
      // Offline fallback saving
      if (editingOffer) {
        const index = MOCK_OFFERS.findIndex((o) => o.id === editingOffer.id);
        if (index > -1) MOCK_OFFERS[index] = { ...editingOffer, ...payload };
        toast.success("Offer saved (offline mode)");
      } else {
        MOCK_OFFERS.push({
          id: String(Date.now()),
          ...payload,
        });
        toast.success("Offer created (offline mode)");
      }
      setIsModalOpen(false);
      resetForm();
      return;
    }

    if (editingOffer) {
      updateMutation.mutate({ id: editingOffer.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleDelete = (id: string) => {
    if (!confirm("Are you sure you want to delete this offer?")) return;
    if (isOffline) {
      const index = MOCK_OFFERS.findIndex((o) => o.id === id);
      if (index > -1) MOCK_OFFERS.splice(index, 1);
      queryClient.invalidateQueries({ queryKey: ["admin", "offers"] });
      toast.success("Offer deleted (offline mode)");
      return;
    }
    deleteMutation.mutate(id);
  };

  const handleToggleActive = (id: string) => {
    if (isOffline) {
      const index = MOCK_OFFERS.findIndex((o) => o.id === id);
      if (index > -1) {
        MOCK_OFFERS[index].isActive = !MOCK_OFFERS[index].isActive;
        toast.success(`Offer status updated (offline mode)`);
      }
      queryClient.invalidateQueries({ queryKey: ["admin", "offers"] });
      return;
    }
    toggleMutation.mutate(id);
  };

  // Helper to resolve entity name for applicability
  const getApplicableName = (type: string, id: string | null) => {
    if (type === "ALL") return "Storewide (All products)";
    if (type === "CATEGORY") {
      const cat = categories.find((c: any) => c.id === id);
      return cat ? `Category: ${cat.name}` : `Category (ID: ${id})`;
    }
    if (type === "PRODUCT") {
      const prod = products.find((p: any) => p.id === id);
      return prod ? `Product: ${prod.name}` : `Product (ID: ${id})`;
    }
    return "Unknown";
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
          <h1 className="heading-2">Offers & Product Discounts</h1>
          <p className="body-small mt-1">Configure category or item-level discount rates</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="btn btn-primary btn-sm flex items-center gap-1 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add Custom Offer
        </button>
      </div>

      {/* Filter Bar */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="input-icon-wrapper flex-1">
          <Search className="input-icon" />
          <input
            placeholder="Search offers by title..."
            className="input w-full"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Offers Table */}
      {loadingOffers ? (
        <div className="flex flex-col items-center justify-center min-h-[250px] gap-2">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm font-medium text-text-secondary">Retrieving marketing offers...</p>
        </div>
      ) : activeOffers.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-12 h-12 rounded-xl bg-soft-red flex items-center justify-center mx-auto mb-4">
            <Percent className="w-6 h-6 text-primary" />
          </div>
          <h3 className="heading-4 mb-1">No Offers Found</h3>
          <p className="body-small max-w-sm mx-auto mb-6">
            You haven't configured any promotions yet. Set up category or storewide discounts.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn btn-primary btn-sm inline-flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Create First Offer
          </button>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table-invoice w-full text-left">
              <thead>
                <tr className="bg-bg-secondary border-b border-border text-xs uppercase text-text-secondary font-bold">
                  <th className="p-4">Title / Campaign</th>
                  <th className="p-4">Applicable To</th>
                  <th className="p-4">Discount</th>
                  <th className="p-4">Validity Period</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm text-text-primary">
                {activeOffers.map((offer: any) => {
                  const now = new Date();
                  const isExpired = new Date(offer.endDate) < now;
                  const isUpcoming = new Date(offer.startDate) > now;
                  const isLive = offer.isActive && !isExpired && !isUpcoming;

                  return (
                    <tr key={offer.id} className="hover:bg-hover-bg transition-colors">
                      <td className="p-4">
                        <div className="font-semibold text-text-primary">{offer.title}</div>
                        {offer.description && (
                          <div className="text-xs text-text-tertiary mt-0.5 line-clamp-1">
                            {offer.description}
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-bg-tertiary text-text-secondary">
                          {offer.applicableType === "ALL" && <Tag className="w-3 h-3" />}
                          {offer.applicableType === "CATEGORY" && <CheckCircle className="w-3 h-3" />}
                          {offer.applicableType === "PRODUCT" && <ShoppingBag className="w-3 h-3" />}
                          {getApplicableName(offer.applicableType, offer.applicableId)}
                        </span>
                      </td>
                      <td className="p-4 font-bold text-primary">{offer.discountPercent}% OFF</td>
                      <td className="p-4 text-xs text-text-secondary">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-text-tertiary" />
                          <span>
                            {new Date(offer.startDate).toLocaleDateString()} -{" "}
                            {new Date(offer.endDate).toLocaleDateString()}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggleActive(offer.id)}
                            className={`w-9 h-5 rounded-full transition-colors relative shrink-0 ${
                              offer.isActive ? "bg-primary" : "bg-gray-300"
                            }`}
                          >
                            <div
                              className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${
                                offer.isActive ? "translate-x-4.5" : "translate-x-0.5"
                              }`}
                            />
                          </button>
                          <span
                            className={`text-xs font-bold ${
                              isLive
                                ? "text-success"
                                : isExpired
                                ? "text-red-500"
                                : "text-amber-500"
                            }`}
                          >
                            {isLive ? "Live" : isExpired ? "Expired" : "Scheduled"}
                          </span>
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEditClick(offer)}
                            className="p-1.5 hover:bg-bg-tertiary rounded-lg text-text-secondary transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(offer.id)}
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
                <Percent className="w-5 h-5 text-primary" />
                {editingOffer ? "Edit Custom Offer" : "Add Custom Offer"}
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
                  Offer Title *
                </label>
                <input
                  required
                  minLength={3}
                  maxLength={100}
                  placeholder="e.g. Diwali Sparklers Flat Discount"
                  className="input w-full"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-text-primary block mb-1">
                  Description
                </label>
                <textarea
                  placeholder="Brief details about the promotional offer..."
                  maxLength={300}
                  className="input w-full resize-none"
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-text-primary block mb-1">
                    Discount Percent (%) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    required
                    className="input w-full"
                    value={formData.discountPercent}
                    onChange={(e) =>
                      setFormData({ ...formData, discountPercent: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-text-primary block mb-1">
                    Applicable Level
                  </label>
                  <select
                    className="input w-full"
                    value={formData.applicableType}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        applicableType: e.target.value,
                        applicableId: "",
                      })
                    }
                  >
                    <option value="ALL">Storewide (All)</option>
                    <option value="CATEGORY">Category</option>
                    <option value="PRODUCT">Product SKU</option>
                  </select>
                </div>
              </div>

              {formData.applicableType !== "ALL" && (
                <div>
                  <label className="text-sm font-semibold text-text-primary block mb-1">
                    Select {formData.applicableType === "CATEGORY" ? "Category" : "Product"} *
                  </label>
                  <select
                    required
                    className="input w-full"
                    value={formData.applicableId}
                    onChange={(e) => setFormData({ ...formData, applicableId: e.target.value })}
                  >
                    <option value="">-- Choose one --</option>
                    {formData.applicableType === "CATEGORY"
                      ? categories.map((cat: any) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))
                      : products.map((prod: any) => (
                          <option key={prod.id} value={prod.id}>
                            [{prod.sku}] {prod.name}
                          </option>
                        ))}
                  </select>
                </div>
              )}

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
                  {editingOffer ? "Save Offer" : "Add Offer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
