"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { apiClient } from "@/lib/api-client";
import { 
  Plus, Edit, Trash2, ArrowUp, ArrowDown, 
  Upload, X, Loader2, Image as ImageIcon 
} from "lucide-react";

// Mock Fallbacks
const MOCK_CATEGORIES = [
  { id: "1", name: "Sparklers", slug: "sparklers", isActive: true, sortOrder: 1 },
  { id: "2", name: "Aerial Shots", slug: "aerial-shots", isActive: true, sortOrder: 2 },
  { id: "3", name: "Ground Spinners", slug: "ground-spinners", isActive: true, sortOrder: 3 },
  { id: "4", name: "Flower Pots", slug: "flower-pots", isActive: true, sortOrder: 4 },
];

interface CategoryFormInput {
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  isActive: boolean;
}

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any | null>(null);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);

  // Form State
  const [form, setForm] = useState<CategoryFormInput>({
    name: "",
    slug: "",
    description: "",
    imageUrl: "",
    isActive: true,
  });

  const [uploadingImage, setUploadingImage] = useState(false);

  // Queries
  const { data: categoriesData, isLoading: loadingCategories } = useQuery({
    queryKey: ["admin", "categories"],
    queryFn: () => apiClient.get<any>("/categories"),
    retry: false,
  });

  const activeCategories = categoriesData?.data || MOCK_CATEGORIES;

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: any) => apiClient.post("/categories", data),
    onMutate: () => {
      return { toastId: toast.loading("Creating category...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Category created successfully!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
      setIsModalOpen(false);
      resetForm();
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to create category", { id: context?.toastId });
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => apiClient.put(`/categories/${id}`, data),
    onMutate: () => {
      return { toastId: toast.loading("Saving category...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Category updated successfully!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
      setIsModalOpen(false);
      resetForm();
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to update category", { id: context?.toastId });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/categories/${id}`),
    onMutate: () => {
      return { toastId: toast.loading("Deleting category...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Category deleted successfully!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
      setIsDeletingId(null);
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to delete category", { id: context?.toastId });
    }
  });

  const toggleActiveMutation = useMutation({
    mutationFn: (id: string) => apiClient.patch(`/categories/${id}/toggle`),
    onMutate: () => {
      return { toastId: toast.loading("Updating category status...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Category active status updated successfully!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to update status", { id: context?.toastId });
    }
  });

  const reorderMutation = useMutation({
    mutationFn: (ids: string[]) => apiClient.patch("/categories/reorder", { ids }),
    onMutate: () => {
      return { toastId: toast.loading("Reordering categories...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Category ordering saved!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to save category order", { id: context?.toastId });
    }
  });

  const resetForm = () => {
    setForm({
      name: "",
      slug: "",
      description: "",
      imageUrl: "",
      isActive: true,
    });
    setEditingCategory(null);
  };

  const handleOpenCreate = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (category: any) => {
    setEditingCategory(category);
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description || "",
      imageUrl: category.imageUrl || "",
      isActive: category.isActive,
    });
    setIsModalOpen(true);
  };

  const handleNameChange = (name: string) => {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    setForm({ ...form, name, slug });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    const toastId = toast.loading("Uploading category image...");
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await apiClient.upload<any>("/upload", formData);
      setForm(prev => ({ ...prev, imageUrl: res.url }));
      toast.success("Image uploaded successfully!", { id: toastId });
    } catch (err: any) {
      toast.error(err.message || "Failed to upload image", { id: toastId });
      console.error("Upload failed", err);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCategory) {
      updateMutation.mutate({ id: editingCategory.id, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  // Reordering controls
  const handleMove = (index: number, direction: "up" | "down") => {
    const items = [...activeCategories];
    const targetIndex = direction === "up" ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= items.length) return;

    // Swap items
    const temp = items[index];
    items[index] = items[targetIndex];
    items[targetIndex] = temp;

    const ids = items.map((item) => item.id);
    reorderMutation.mutate(ids);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-2">Categories</h1>
          <p className="body-small mt-1">Manage catalog classifications and sorting rules.</p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary btn-sm flex items-center cursor-pointer">
          <Plus className="w-4 h-4 mr-1" /> Add Category
        </button>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-bg-secondary border-b border-border">
                <th className="w-20 px-4 py-3 text-center text-xs font-semibold text-text-secondary uppercase tracking-wider">Order</th>
                <th className="text-left text-xs font-semibold text-text-secondary uppercase tracking-wider px-4 py-3">Category</th>
                <th className="text-left text-xs font-semibold text-text-secondary uppercase tracking-wider px-4 py-3">Slug</th>
                <th className="text-center text-xs font-semibold text-text-secondary uppercase tracking-wider px-4 py-3">Status</th>
                <th className="text-center text-xs font-semibold text-text-secondary uppercase tracking-wider px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loadingCategories ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-4 py-4"><div className="h-6 bg-bg-tertiary rounded w-8 mx-auto" /></td>
                    <td className="px-4 py-4"><div className="h-8 bg-bg-tertiary rounded w-36" /></td>
                    <td className="px-4 py-4"><div className="h-4 bg-bg-tertiary rounded w-20" /></td>
                    <td className="px-4 py-4"><div className="h-4 bg-bg-tertiary rounded w-16 mx-auto" /></td>
                    <td className="px-4 py-4"><div className="h-6 bg-bg-tertiary rounded w-20 mx-auto" /></td>
                  </tr>
                ))
              ) : activeCategories.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-sm text-text-secondary">
                    No categories found. Click Add Category to create one.
                  </td>
                </tr>
              ) : (
                activeCategories.map((cat: any, index: number) => (
                  <tr key={cat.id} className="hover:bg-bg-secondary/50 transition-colors">
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          disabled={index === 0}
                          onClick={() => handleMove(index, "up")}
                          className="p-1 hover:bg-hover-bg text-text-secondary hover:text-text-primary rounded disabled:opacity-30 disabled:pointer-events-none transition-colors"
                          title="Move Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          disabled={index === activeCategories.length - 1}
                          onClick={() => handleMove(index, "down")}
                          className="p-1 hover:bg-hover-bg text-text-secondary hover:text-text-primary rounded disabled:opacity-30 disabled:pointer-events-none transition-colors"
                          title="Move Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-bg-tertiary rounded overflow-hidden flex items-center justify-center border border-border-light">
                          {cat.imageUrl ? (
                            <img src={cat.imageUrl} alt={cat.name} className="w-full h-full object-cover" />
                          ) : (
                            <ImageIcon className="w-4 h-4 text-text-tertiary" />
                          )}
                        </div>
                        <span className="text-sm font-semibold text-text-primary">{cat.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-text-secondary font-mono">{cat.slug}</td>
                    <td className="px-4 py-3 text-center">
                      <button 
                        onClick={() => toggleActiveMutation.mutate(cat.id)}
                        className="hover:opacity-80 transition-opacity"
                      >
                        {cat.isActive ? (
                          <span className="badge badge-success">Active</span>
                        ) : (
                          <span className="badge badge-neutral">Inactive</span>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <button 
                          onClick={() => handleOpenEdit(cat)}
                          className="p-1.5 text-text-secondary hover:text-primary rounded-md hover:bg-bg-secondary transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4.5 h-4.5" />
                        </button>
                        <button 
                          onClick={() => setIsDeletingId(cat.id)}
                          className="p-1.5 text-text-secondary hover:text-red-500 rounded-md hover:bg-bg-secondary transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation */}
      {isDeletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-fade-in p-4">
          <div className="card max-w-sm w-full p-6 space-y-4">
            <h3 className="heading-4 text-text-primary">Delete Category</h3>
            <p className="text-sm text-text-secondary">
              Are you sure you want to delete this category? All products associated with this category might be affected.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button onClick={() => setIsDeletingId(null)} className="btn btn-ghost btn-sm">Cancel</button>
              <button 
                onClick={() => deleteMutation.mutate(isDeletingId)} 
                className="btn btn-primary btn-sm bg-red-600 hover:bg-red-700"
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? "Deleting..." : "Delete Category"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-fade-in">
          <div className="card max-w-md w-full p-6 relative">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 p-1 rounded-lg text-text-secondary hover:text-text-primary hover:bg-hover-bg"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="heading-3 mb-6">{editingCategory ? "Edit Category" : "Add Category"}</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <label className="text-xs font-semibold text-text-primary mb-1 block">Category Name</label>
                <input 
                  type="text" 
                  required 
                  minLength={3}
                  maxLength={50}
                  className="input text-sm w-full"
                  placeholder="e.g. Sparklers"
                  value={form.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                />
              </div>

              {/* Slug */}
              <div>
                <label className="text-xs font-semibold text-text-primary mb-1 block">URL Slug</label>
                <input 
                  type="text" 
                  required 
                  className="input text-sm w-full bg-bg-secondary cursor-not-allowed"
                  placeholder="sparklers"
                  value={form.slug}
                  readOnly
                />
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-semibold text-text-primary mb-1 block">Description</label>
                <textarea 
                  className="input text-sm w-full min-h-[60px]"
                  placeholder="Describe items falling under this classification..."
                  minLength={5}
                  maxLength={200}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              {/* Image Upload */}
              <div>
                <label className="text-xs font-semibold text-text-primary mb-1.5 block">Category Image</label>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded border border-border bg-bg-secondary flex items-center justify-center overflow-hidden shrink-0">
                    {uploadingImage ? (
                      <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    ) : form.imageUrl ? (
                      <img src={form.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-5 h-5 text-text-tertiary" />
                    )}
                  </div>
                  <div className="flex-1">
                    <label className="btn btn-secondary btn-xs flex items-center w-max gap-1 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Banner</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleImageUpload} 
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Switches */}
              <label className="flex items-center gap-2 cursor-pointer select-none pt-2">
                <input 
                  type="checkbox" 
                  className="sr-only" 
                  checked={form.isActive} 
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })} 
                />
                <div className={`w-8 h-4 rounded-full relative transition-colors ${form.isActive ? 'bg-emerald-500' : 'bg-bg-tertiary'}`}>
                  <div className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.25 transition-transform ${form.isActive ? 'translate-x-4.25' : 'translate-x-0.25'}`} />
                </div>
                <span className="text-xs font-semibold text-text-secondary">Active Status</span>
              </label>

              {/* Buttons */}
              <div className="flex justify-end gap-2.5 pt-4 border-t border-border mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-ghost btn-sm">Cancel</button>
                <button 
                  type="submit" 
                  className="btn btn-primary btn-sm cursor-pointer"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {createMutation.isPending || updateMutation.isPending ? "Saving..." : (editingCategory ? "Save Changes" : "Create Category")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
