"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { apiClient } from "@/lib/api-client";
import {
  Image,
  Plus,
  Trash2,
  Edit2,
  X,
  Loader2,
  Database,
  ArrowUp,
  ArrowDown,
  Eye,
  Link as LinkIcon,
} from "lucide-react";

// Mock Fallbacks
const MOCK_BANNERS = [
  {
    id: "1",
    title: "Diwali Special Festival Dhamaka",
    imageUrl: "",
    linkUrl: "/products",
    sortOrder: 1,
    isActive: true,
    placement: "HERO",
  },
  {
    id: "2",
    title: "Flat 40% Off on Gift Boxes",
    imageUrl: "",
    linkUrl: "/products?category=gift-boxes",
    sortOrder: 2,
    isActive: true,
    placement: "PROMO",
  },
];

export default function AdminBannersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const limit = 20;

  // Modal & form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<any | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    imageUrl: "",
    linkUrl: "",
    sortOrder: 1,
    isActive: true,
    placement: "HERO", // HERO, CATEGORY, PROMO, SIDEBAR
  });

  // Queries
  const { data: bannersData, isLoading: loadingBanners, isError: bannersError } = useQuery({
    queryKey: ["admin", "banners", page],
    queryFn: () =>
      apiClient.get<any>("/banners", {
        params: { page, limit },
      }),
    retry: false,
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: any) => apiClient.post("/banners", data),
    onMutate: () => {
      return { toastId: toast.loading("Creating banner...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Banner created successfully!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "banners"] });
      setIsModalOpen(false);
      resetForm();
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to create banner", { id: context?.toastId });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiClient.put(`/banners/${id}`, data),
    onMutate: () => {
      return { toastId: toast.loading("Saving banner changes...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Banner updated successfully!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "banners"] });
      setIsModalOpen(false);
      resetForm();
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to update banner", { id: context?.toastId });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/banners/${id}`),
    onMutate: () => {
      return { toastId: toast.loading("Deleting banner...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Banner deleted successfully!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "banners"] });
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to delete banner", { id: context?.toastId });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (id: string) => apiClient.patch(`/banners/${id}/toggle`),
    onMutate: () => {
      return { toastId: toast.loading("Updating banner status...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Banner active status updated!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "banners"] });
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to update status", { id: context?.toastId });
    },
  });

  const reorderMutation = useMutation({
    mutationFn: (ids: string[]) => apiClient.patch("/banners/reorder", { ids }),
    onMutate: () => {
      return { toastId: toast.loading("Saving banner order...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Banners reordered successfully!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "banners"] });
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to save reorder", { id: context?.toastId });
    },
  });

  const activeBanners = bannersData?.data || MOCK_BANNERS;
  const isOffline = bannersError || !bannersData;

  const resetForm = () => {
    setFormData({
      title: "",
      imageUrl: "",
      linkUrl: "",
      sortOrder: activeBanners.length + 1,
      isActive: true,
      placement: "HERO",
    });
    setEditingBanner(null);
  };

  const handleEditClick = (banner: any) => {
    setEditingBanner(banner);
    setFormData({
      title: banner.title,
      imageUrl: banner.imageUrl || "",
      linkUrl: banner.linkUrl || "",
      sortOrder: Number(banner.sortOrder),
      isActive: banner.isActive,
      placement: banner.placement,
    });
    setIsModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    const fd = new FormData();
    fd.append("file", file);

    try {
      const res = await apiClient.upload<any>("/upload", fd);
      setFormData((prev) => ({ ...prev, imageUrl: res.url }));
    } catch (err: any) {
      alert(err.message || "Image upload failed. Set text URL manually.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.imageUrl) {
      alert("Please fill in all required fields");
      return;
    }

    const payload = {
      ...formData,
      sortOrder: Number(formData.sortOrder),
    };

    if (isOffline) {
      if (editingBanner) {
        const index = MOCK_BANNERS.findIndex((b) => b.id === editingBanner.id);
        if (index > -1) MOCK_BANNERS[index] = { ...editingBanner, ...payload };
        toast.success("Banner saved (offline mode)");
      } else {
        MOCK_BANNERS.push({
          id: String(Date.now()),
          ...payload,
        });
        toast.success("Banner created (offline mode)");
      }
      setIsModalOpen(false);
      resetForm();
      return;
    }

    if (editingBanner) {
      updateMutation.mutate({ id: editingBanner.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleDelete = (id: string) => {
    if (!confirm("Are you sure you want to delete this promo banner?")) return;
    if (isOffline) {
      const index = MOCK_BANNERS.findIndex((b) => b.id === id);
      if (index > -1) MOCK_BANNERS.splice(index, 1);
      queryClient.invalidateQueries({ queryKey: ["admin", "banners"] });
      toast.success("Banner deleted (offline mode)");
      return;
    }
    deleteMutation.mutate(id);
  };

  const handleToggleActive = (id: string) => {
    if (isOffline) {
      const index = MOCK_BANNERS.findIndex((b) => b.id === id);
      if (index > -1) {
        MOCK_BANNERS[index].isActive = !MOCK_BANNERS[index].isActive;
        toast.success(`Banner status updated (offline mode)`);
      }
      queryClient.invalidateQueries({ queryKey: ["admin", "banners"] });
      return;
    }
    toggleMutation.mutate(id);
  };

  const handleMove = (index: number, direction: "UP" | "DOWN") => {
    const nextIndex = direction === "UP" ? index - 1 : index + 1;
    if (nextIndex < 0 || nextIndex >= activeBanners.length) return;

    const list = [...activeBanners];
    const temp = list[index];
    list[index] = list[nextIndex];
    list[nextIndex] = temp;

    const ids = list.map((b) => b.id);
    if (isOffline) {
      list.forEach((b, idx) => {
        b.sortOrder = idx + 1;
      });
      MOCK_BANNERS.length = 0;
      MOCK_BANNERS.push(...list);
      queryClient.invalidateQueries({ queryKey: ["admin", "banners"] });
      toast.success("Banners reordered (offline mode)");
      return;
    }

    reorderMutation.mutate(ids);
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
          <h1 className="heading-2">Promotional Banners</h1>
          <p className="body-small mt-1">Configure layout banners across the customer e-commerce screens</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="btn btn-primary btn-sm flex items-center gap-1 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add Promo Banner
        </button>
      </div>

      {/* Banners Grid / List */}
      {loadingBanners ? (
        <div className="flex flex-col items-center justify-center min-h-[250px] gap-2">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm font-medium text-text-secondary">Retrieving banners list...</p>
        </div>
      ) : activeBanners.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-12 h-12 rounded-xl bg-soft-red flex items-center justify-center mx-auto mb-4">
            <Image className="w-6 h-6 text-primary" />
          </div>
          <h3 className="heading-4 mb-1">No Banners Configured</h3>
          <p className="body-small max-w-sm mx-auto mb-6">
            Upload promotional banners to showcase key campaigns dynamically on the frontend.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn btn-primary btn-sm inline-flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Create First Banner
          </button>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table-invoice w-full text-left">
              <thead>
                <tr className="bg-bg-secondary border-b border-border text-xs uppercase text-text-secondary font-bold">
                  <th className="p-4">Sort</th>
                  <th className="p-4">Graphic Preview</th>
                  <th className="p-4">Title / Placement</th>
                  <th className="p-4">Link Destination</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm text-text-primary">
                {activeBanners.map((banner: any, index: number) => (
                  <tr key={banner.id} className="hover:bg-hover-bg transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleMove(index, "UP")}
                          disabled={index === 0}
                          className="p-1 hover:bg-bg-tertiary rounded-md disabled:opacity-30"
                          title="Move Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleMove(index, "DOWN")}
                          disabled={index === activeBanners.length - 1}
                          className="p-1 hover:bg-bg-tertiary rounded-md disabled:opacity-30"
                          title="Move Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="w-24 h-12 bg-bg-tertiary border border-border rounded-lg overflow-hidden flex items-center justify-center relative">
                        {banner.imageUrl ? (
                          <img
                            src={banner.imageUrl}
                            alt={banner.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-xl text-text-tertiary font-bold">🧨</span>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="font-semibold text-text-primary">{banner.title}</div>
                      <div className="inline-flex items-center mt-1 text-[10px] uppercase font-extrabold px-1.5 py-0.5 rounded bg-soft-red text-primary">
                        {banner.placement} Banner
                      </div>
                    </td>
                    <td className="p-4 text-text-secondary font-medium">
                      {banner.linkUrl ? (
                        <div className="flex items-center gap-1 text-xs">
                          <LinkIcon className="w-3 h-3 text-text-tertiary" />
                          <span>{banner.linkUrl}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-text-tertiary italic">None</span>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleActive(banner.id)}
                          className={`w-9 h-5 rounded-full transition-colors relative shrink-0 ${
                            banner.isActive ? "bg-primary" : "bg-gray-300"
                          }`}
                        >
                          <div
                            className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${
                              banner.isActive ? "translate-x-4.5" : "translate-x-0.5"
                            }`}
                          />
                        </button>
                        <span
                          className={`text-xs font-bold ${
                            banner.isActive ? "text-success" : "text-text-tertiary"
                          }`}
                        >
                          {banner.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEditClick(banner)}
                          className="p-1.5 hover:bg-bg-tertiary rounded-lg text-text-secondary transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(banner.id)}
                          className="p-1.5 hover:bg-soft-red rounded-lg text-primary transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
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
                <Image className="w-5 h-5 text-primary" />
                {editingBanner ? "Edit Promo Banner" : "Add Promo Banner"}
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
                  Banner Title *
                </label>
                <input
                  required
                  minLength={3}
                  maxLength={100}
                  placeholder="e.g. Festival Season Offer Banner"
                  className="input w-full"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-text-primary block mb-1">
                    Placement Spot
                  </label>
                  <select
                    className="input w-full"
                    value={formData.placement}
                    onChange={(e) => setFormData({ ...formData, placement: e.target.value })}
                  >
                    <option value="HERO">Homepage Hero</option>
                    <option value="PROMO">Campaign Promo</option>
                    <option value="CATEGORY">Category Section</option>
                    <option value="SIDEBAR">Admin Sidebar</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-semibold text-text-primary block mb-1">
                    Sort Index Order
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={1000}
                    className="input w-full"
                    value={formData.sortOrder}
                    onChange={(e) => setFormData({ ...formData, sortOrder: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-text-primary block mb-1">
                  Banner Image Source *
                </label>
                <div className="flex gap-2 items-center">
                  <input
                    required
                    minLength={5}
                    maxLength={500}
                    placeholder="Enter raw graphic URL..."
                    className="input w-full flex-1"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  />
                  <div className="relative">
                    <input
                      type="file"
                      id="banner-image-file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageUpload}
                    />
                    <label
                      htmlFor="banner-image-file"
                      className="btn btn-secondary btn-sm flex items-center gap-1 cursor-pointer"
                    >
                      {uploadingImage ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                      Upload File
                    </label>
                  </div>
                </div>
              </div>

              {formData.imageUrl && (
                <div className="border border-border p-2 rounded-lg bg-bg-secondary flex justify-center max-h-[140px] overflow-hidden">
                  <img
                    src={formData.imageUrl}
                    alt="Uploaded preview"
                    className="object-contain max-h-[120px]"
                  />
                </div>
              )}

              <div>
                <label className="text-sm font-semibold text-text-primary block mb-1">
                  Link URL Destination
                </label>
                <input
                  placeholder="e.g. /products?category=sparklers"
                  maxLength={200}
                  className="input w-full"
                  value={formData.linkUrl}
                  onChange={(e) => setFormData({ ...formData, linkUrl: e.target.value })}
                />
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
                  disabled={createMutation.isPending || updateMutation.isPending || uploadingImage}
                  className="btn btn-primary btn-sm flex items-center gap-1"
                >
                  {(createMutation.isPending || updateMutation.isPending) && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  {editingBanner ? "Save Banner" : "Add Banner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
