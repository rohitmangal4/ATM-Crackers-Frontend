"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { apiClient } from "@/lib/api-client";
import { 
  Plus, Search, Edit, Trash2, Star, 
  AlertTriangle, Upload, Eye, ToggleLeft, ToggleRight, X, Loader2
} from "lucide-react";

// Mock Fallbacks
const MOCK_PRODUCTS = [
  { id: "1", name: "10cm Color Sparklers (Box of 10)", sku: "SPK-001", price: 50, stockQuantity: 500, lowStockThreshold: 10, category: { name: "Sparklers" }, categoryId: "1", isActive: true, isFeatured: false, images: [] },
  { id: "2", name: "Sky Shot 7 in 1", sku: "AER-001", price: 850, stockQuantity: 100, lowStockThreshold: 10, category: { name: "Aerial Shots" }, categoryId: "2", isActive: true, isFeatured: true, images: [] },
  { id: "3", name: "Ground Chakra Supreme", sku: "GRD-001", price: 320, stockQuantity: 8, lowStockThreshold: 10, category: { name: "Ground Spinners" }, categoryId: "3", isActive: true, isFeatured: true, images: [] },
  { id: "4", name: "Flower Pot Supreme", sku: "FLW-001", price: 280, stockQuantity: 300, lowStockThreshold: 10, category: { name: "Flower Pots" }, categoryId: "4", isActive: true, isFeatured: true, images: [] },
];

const MOCK_CATEGORIES = [
  { id: "1", name: "Sparklers" },
  { id: "2", name: "Aerial Shots" },
  { id: "3", name: "Ground Spinners" },
  { id: "4", name: "Flower Pots" },
  { id: "5", name: "Gift Boxes" },
];

interface ProductFormInput {
  name: string;
  sku: string;
  description: string;
  price: number;
  stockQuantity: number;
  lowStockThreshold: number;
  categoryId: string;
  isActive: boolean;
  isFeatured: boolean;
}

export default function AdminProductsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [page, setPage] = useState(1);
  const limit = 10;

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);

  // Form State
  const [form, setForm] = useState<ProductFormInput>({
    name: "",
    sku: "",
    description: "",
    price: 0,
    stockQuantity: 0,
    lowStockThreshold: 10,
    categoryId: "",
    isActive: true,
    isFeatured: false,
  });

  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageUrl, setImageUrl] = useState("");

  // Queries
  const { data: productsData, isLoading: loadingProducts, isError: errorProducts } = useQuery({
    queryKey: ["admin", "products", page, search, categoryFilter],
    queryFn: () => 
      apiClient.get<any>("/products", {
        params: {
          page,
          limit,
          search: search || undefined,
          categoryId: categoryFilter !== "all" ? categoryFilter : undefined,
        }
      }),
    retry: false,
  });

  const { data: categoriesData } = useQuery({
    queryKey: ["admin", "categories-dropdown"],
    queryFn: () => apiClient.get<any>("/categories"),
    retry: false,
  });

  // Mutations
  const toggleActiveMutation = useMutation({
    mutationFn: (id: string) => apiClient.patch(`/products/${id}/toggle-active`),
    onMutate: () => {
      return { toastId: toast.loading("Updating active status...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Product active status updated successfully!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to toggle active status", { id: context?.toastId });
    }
  });

  const toggleFeaturedMutation = useMutation({
    mutationFn: (id: string) => apiClient.patch(`/products/${id}/toggle-featured`),
    onMutate: () => {
      return { toastId: toast.loading("Updating featured status...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Product featured status updated!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to toggle featured status", { id: context?.toastId });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/products/${id}`),
    onMutate: () => {
      return { toastId: toast.loading("Deleting product...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Product deleted successfully!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      setIsDeletingId(null);
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to delete product", { id: context?.toastId });
    }
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiClient.post("/products", data),
    onMutate: () => {
      return { toastId: toast.loading("Creating product...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Product created successfully!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      setIsModalOpen(false);
      resetForm();
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to create product", { id: context?.toastId });
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => apiClient.put(`/products/${id}`, data),
    onMutate: () => {
      return { toastId: toast.loading("Saving changes...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Product updated successfully!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      setIsModalOpen(false);
      resetForm();
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to update product", { id: context?.toastId });
    }
  });

  const addImageMutation = useMutation({
    mutationFn: ({ productId, url }: { productId: string; url: string }) => 
      apiClient.post(`/products/${productId}/images`, { url, isPrimary: true }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "products"] }),
  });

  // Resolving Lists
  const activeProducts = productsData?.data || MOCK_PRODUCTS;
  const activeCategories = categoriesData?.data || MOCK_CATEGORIES;
  const totalCount = productsData?.meta?.totalItems || activeProducts.length;

  const resetForm = () => {
    setForm({
      name: "",
      sku: "",
      description: "",
      price: 0,
      stockQuantity: 0,
      lowStockThreshold: 10,
      categoryId: activeCategories[0]?.id || "",
      isActive: true,
      isFeatured: false,
    });
    setImageUrl("");
    setEditingProduct(null);
  };

  const handleOpenCreate = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (product: any) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      sku: product.sku || "",
      description: product.description || "",
      price: Number(product.price),
      stockQuantity: product.stockQuantity,
      lowStockThreshold: product.lowStockThreshold,
      categoryId: product.categoryId || "",
      isActive: product.isActive,
      isFeatured: product.isFeatured,
    });
    const primaryImg = product.images?.find((img: any) => img.isPrimary)?.url || product.images?.[0]?.url || "";
    setImageUrl(primaryImg);
    setIsModalOpen(true);
  };

  // Image upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    const toastId = toast.loading("Uploading image...");
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await apiClient.upload<any>("/upload", formData);
      setImageUrl(res.url);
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

    const payload: any = { ...form };
    if (imageUrl) {
      payload.images = [{ url: imageUrl, isPrimary: true }];
    }

    if (editingProduct) {
      updateMutation.mutate({
        id: editingProduct.id,
        data: payload
      });
      // If image changed, also add it explicitly to DB if needed
      const primaryImg = editingProduct.images?.find((img: any) => img.isPrimary)?.url;
      if (imageUrl && imageUrl !== primaryImg) {
        addImageMutation.mutate({ productId: editingProduct.id, url: imageUrl });
      }
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="heading-2">Products</h1>
          <p className="body-small mt-1">Manage your store product catalog and inventory thresholds.</p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary btn-sm flex items-center cursor-pointer">
          <Plus className="w-4 h-4 mr-1" /> Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="input-icon-wrapper flex-1">
          <Search className="input-icon" />
          <input 
            type="text" 
            placeholder="Search by name or SKU..." 
            className="input w-full text-sm" 
            value={search} 
            onChange={(e) => { setSearch(e.target.value); setPage(1); }} 
          />
        </div>
        <select 
          className="input text-sm w-full sm:w-48" 
          value={categoryFilter} 
          onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
        >
          <option value="all">All Categories</option>
          {activeCategories.map((c: any) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-bg-secondary border-b border-border">
                <th className="text-left text-xs font-semibold text-text-secondary uppercase tracking-wider px-4 py-3">Product</th>
                <th className="text-left text-xs font-semibold text-text-secondary uppercase tracking-wider px-4 py-3">SKU</th>
                <th className="text-right text-xs font-semibold text-text-secondary uppercase tracking-wider px-4 py-3">Price</th>
                <th className="text-right text-xs font-semibold text-text-secondary uppercase tracking-wider px-4 py-3">Stock</th>
                <th className="text-center text-xs font-semibold text-text-secondary uppercase tracking-wider px-4 py-3">Featured</th>
                <th className="text-center text-xs font-semibold text-text-secondary uppercase tracking-wider px-4 py-3">Status</th>
                <th className="text-center text-xs font-semibold text-text-secondary uppercase tracking-wider px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loadingProducts ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-4 py-4"><div className="h-10 bg-bg-tertiary rounded w-48" /></td>
                    <td className="px-4 py-4"><div className="h-4 bg-bg-tertiary rounded w-16" /></td>
                    <td className="px-4 py-4"><div className="h-4 bg-bg-tertiary rounded w-12 ml-auto" /></td>
                    <td className="px-4 py-4"><div className="h-4 bg-bg-tertiary rounded w-12 ml-auto" /></td>
                    <td className="px-4 py-4"><div className="h-4 bg-bg-tertiary rounded w-8 mx-auto" /></td>
                    <td className="px-4 py-4"><div className="h-4 bg-bg-tertiary rounded w-16 mx-auto" /></td>
                    <td className="px-4 py-4"><div className="h-6 bg-bg-tertiary rounded w-20 mx-auto" /></td>
                  </tr>
                ))
              ) : activeProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-sm text-text-secondary">
                    No products found. Add your first product catalog above.
                  </td>
                </tr>
              ) : (
                activeProducts.map((product: any) => {
                  const primaryImg = product.images?.find((img: any) => img.isPrimary)?.url || product.images?.[0]?.url || "";
                  const isLowStock = product.stockQuantity <= product.lowStockThreshold;

                  return (
                    <tr key={product.id} className="hover:bg-bg-secondary/50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-bg-tertiary rounded-lg overflow-hidden flex items-center justify-center shrink-0 border border-border-light">
                            {primaryImg ? (
                              <img src={primaryImg} alt={product.name} className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-lg opacity-30">🧨</span>
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-text-primary line-clamp-1">{product.name}</p>
                            <p className="text-xs text-text-tertiary">{product.category?.name || "General"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-text-secondary font-mono">{product.sku || "N/A"}</td>
                      <td className="px-4 py-3 text-right">
                        <p className="text-sm font-semibold text-text-primary">₹{Number(product.price).toLocaleString("en-IN")}</p>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className={`text-sm font-medium ${isLowStock ? 'text-red-500 font-bold' : 'text-text-primary'}`}>
                          {product.stockQuantity}
                        </span>
                        {isLowStock && (
                          <div className="flex items-center justify-end gap-1 text-[10px] text-red-500 font-semibold mt-0.5">
                            <AlertTriangle className="w-3 h-3" />
                            <span>Low Stock</span>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button 
                          onClick={() => toggleFeaturedMutation.mutate(product.id)}
                          className="p-1 rounded hover:bg-hover-bg text-text-tertiary hover:text-warning transition-colors"
                          title="Toggle Featured"
                        >
                          <Star className={`w-4 h-4 ${product.isFeatured ? "text-warning fill-warning" : ""}`} />
                        </button>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => toggleActiveMutation.mutate(product.id)}
                          className="hover:opacity-80 transition-opacity"
                        >
                          {product.isActive ? (
                            <span className="badge badge-success">Active</span>
                          ) : (
                            <span className="badge badge-neutral">Inactive</span>
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1.5">
                          <button 
                            onClick={() => handleOpenEdit(product)}
                            className="p-1.5 text-text-secondary hover:text-primary rounded-md hover:bg-bg-secondary transition-colors" 
                            title="Edit"
                          >
                            <Edit className="w-4.5 h-4.5" />
                          </button>
                          <button 
                            onClick={() => setIsDeletingId(product.id)}
                            className="p-1.5 text-text-secondary hover:text-red-500 rounded-md hover:bg-bg-secondary transition-colors" 
                            title="Delete"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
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
        
        {/* Pagination */}
        <div className="px-4 py-3 border-t border-border bg-bg-secondary flex items-center justify-between">
          <p className="text-xs text-text-secondary">
            Showing {activeProducts.length} of {totalCount} products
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
              disabled={activeProducts.length < limit}
              onClick={() => setPage(p => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {isDeletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-fade-in p-4">
          <div className="card max-w-sm w-full p-6 space-y-4">
            <h3 className="heading-4 text-text-primary">Delete Product</h3>
            <p className="text-sm text-text-secondary">
              Are you sure you want to delete this product? This action is permanent and cannot be undone.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button 
                onClick={() => setIsDeletingId(null)}
                className="btn btn-ghost btn-sm"
              >
                Cancel
              </button>
              <button 
                onClick={() => deleteMutation.mutate(isDeletingId)}
                className="btn btn-primary btn-sm bg-red-600 hover:bg-red-700"
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? "Deleting..." : "Delete Product"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 overflow-y-auto p-4 animate-fade-in">
          <div className="card max-w-2xl w-full p-6 relative max-h-[90vh] overflow-y-auto scrollbar-thin">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 p-1 rounded-lg text-text-secondary hover:text-text-primary hover:bg-hover-bg"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="heading-3 mb-6">
              {editingProduct ? "Edit Product" : "Add Product"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Name */}
                <div>
                  <label className="text-xs font-semibold text-text-primary mb-1 block">Product Name</label>
                  <input 
                    type="text" 
                    required 
                    minLength={3}
                    maxLength={100}
                    className="input text-sm w-full"
                    placeholder="e.g. 10cm Color Sparklers"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>

                {/* SKU */}
                <div>
                  <label className="text-xs font-semibold text-text-primary mb-1 block">SKU Code</label>
                  <input 
                    type="text" 
                    required 
                    minLength={3}
                    maxLength={20}
                    className="input text-sm w-full"
                    placeholder="e.g. SPK-001"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="text-xs font-semibold text-text-primary mb-1 block">Category</label>
                  <select 
                    className="input text-sm w-full"
                    required
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  >
                    <option value="" disabled>Select category</option>
                    {activeCategories.map((c: any) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                {/* Price */}
                <div>
                  <label className="text-xs font-semibold text-text-primary mb-1 block">Price (₹)</label>
                  <input 
                    type="number" 
                    required 
                    min={0}
                    max={1000000}
                    className="input text-sm w-full"
                    value={form.price || ""}
                    onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })}
                  />
                </div>

                {/* Stock Quantity */}
                <div>
                  <label className="text-xs font-semibold text-text-primary mb-1 block">Initial Stock</label>
                  <input 
                    type="number" 
                    required 
                    min={0}
                    max={100000}
                    className="input text-sm w-full"
                    value={form.stockQuantity || ""}
                    onChange={(e) => setForm({ ...form, stockQuantity: parseInt(e.target.value) || 0 })}
                  />
                </div>

                {/* Low Stock Threshold */}
                <div>
                  <label className="text-xs font-semibold text-text-primary mb-1 block">Low Stock Threshold</label>
                  <input 
                    type="number" 
                    required 
                    min={1}
                    max={10000}
                    className="input text-sm w-full"
                    value={form.lowStockThreshold}
                    onChange={(e) => setForm({ ...form, lowStockThreshold: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-semibold text-text-primary mb-1 block">Description</label>
                <textarea 
                  className="input text-sm w-full min-h-[80px]"
                  placeholder="Provide product features, box packaging count details, etc."
                  minLength={10}
                  maxLength={500}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              {/* Image Upload Area */}
              <div>
                <label className="text-xs font-semibold text-text-primary mb-1.5 block">Product Image</label>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-lg border border-border bg-bg-secondary flex items-center justify-center overflow-hidden shrink-0">
                    {uploadingImage ? (
                      <Loader2 className="w-5 h-5 animate-spin text-primary" />
                    ) : imageUrl ? (
                      <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs text-text-tertiary">No Image</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <label className="btn btn-secondary btn-sm flex items-center w-max gap-1 cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <span>Upload File</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleImageUpload} 
                      />
                    </label>
                    <p className="text-[10px] text-text-tertiary mt-1.5">PNG, JPG, JPEG up to 5MB. Upload automatically fallback to local server.</p>
                  </div>
                </div>
              </div>

              {/* Switches */}
              <div className="flex gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer select-none">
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

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    className="sr-only" 
                    checked={form.isFeatured} 
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} 
                  />
                  <div className={`w-8 h-4 rounded-full relative transition-colors ${form.isFeatured ? 'bg-primary' : 'bg-bg-tertiary'}`}>
                    <div className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.25 transition-transform ${form.isFeatured ? 'translate-x-4.25' : 'translate-x-0.25'}`} />
                  </div>
                  <span className="text-xs font-semibold text-text-secondary">Featured Product</span>
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-2.5 pt-4 border-t border-border mt-6">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="btn btn-ghost btn-sm"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary btn-sm cursor-pointer"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {createMutation.isPending || updateMutation.isPending ? "Saving..." : (editingProduct ? "Save Changes" : "Create Product")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
