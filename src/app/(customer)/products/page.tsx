"use client";

import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, ChevronDown, Loader2 } from "lucide-react";
import { ProductCard } from "@/components/ui/product-card";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

// Mock fallbacks for offline development
const MOCK_CATEGORIES = [
  { id: "all", name: "All", slug: "all" },
  { id: "1", name: "Sparklers", slug: "sparklers" },
  { id: "2", name: "Aerial Shots", slug: "aerial-shots" },
  { id: "3", name: "Ground Spinners", slug: "ground-spinners" },
  { id: "4", name: "Flower Pots", slug: "flower-pots" },
  { id: "5", name: "Gift Boxes", slug: "gift-boxes" },
];

const MOCK_PRODUCTS = [
  {
    id: "1",
    name: "10cm Color Sparklers (Box of 10)",
    slug: "10cm-color-sparklers",
    sku: "SPK-001",
    price: 50,
    originalPrice: 80,
    stockQuantity: 500,
    category: "Sparklers",
    isFeatured: true,
  },
  {
    id: "2",
    name: "15cm Electric Sparklers (Box of 5)",
    slug: "15cm-electric-sparklers",
    sku: "SPK-002",
    price: 80,
    originalPrice: 120,
    stockQuantity: 300,
    category: "Sparklers",
  },
  {
    id: "3",
    name: "Sky Shot 7 in 1",
    slug: "sky-shot-7-in-1",
    sku: "AER-001",
    price: 850,
    originalPrice: 1200,
    stockQuantity: 100,
    category: "Aerial Shots",
    isFeatured: true,
  },
  {
    id: "4",
    name: "Multi Color Aerial 12 Shots",
    slug: "multicolor-aerial-12",
    sku: "AER-002",
    price: 1200,
    originalPrice: 1800,
    stockQuantity: 80,
    category: "Aerial Shots",
    isFeatured: true,
  },
  {
    id: "5",
    name: "Ground Chakra Supreme",
    slug: "ground-chakra-supreme",
    sku: "GRD-001",
    price: 320,
    originalPrice: 500,
    stockQuantity: 400,
    category: "Ground Spinners",
    isFeatured: true,
  },
  {
    id: "6",
    name: "Whistling Spinner (Pack of 5)",
    slug: "whistling-spinner-5",
    sku: "GRD-002",
    price: 180,
    originalPrice: 280,
    stockQuantity: 350,
    category: "Ground Spinners",
  },
  {
    id: "7",
    name: "Flower Pot Supreme",
    slug: "flower-pot-supreme",
    sku: "FLW-001",
    price: 280,
    originalPrice: 400,
    stockQuantity: 300,
    category: "Flower Pots",
    isFeatured: true,
  },
  {
    id: "8",
    name: "Deluxe Flower Pot (Big)",
    slug: "deluxe-flower-pot-big",
    sku: "FLW-002",
    price: 450,
    originalPrice: 650,
    stockQuantity: 200,
    category: "Flower Pots",
  },
  {
    id: "9",
    name: "Sparkle Deluxe Gift Box",
    slug: "sparkle-deluxe-gift-box",
    sku: "GFT-001",
    price: 2500,
    originalPrice: 3500,
    stockQuantity: 50,
    category: "Gift Boxes",
    isFeatured: true,
  },
  {
    id: "10",
    name: "Family Fun Gift Box",
    slug: "family-fun-gift-box",
    sku: "GFT-002",
    price: 1800,
    originalPrice: 2500,
    stockQuantity: 75,
    category: "Gift Boxes",
  },
  {
    id: "11",
    name: "Rainbow Fountain",
    slug: "rainbow-fountain",
    sku: "FNC-001",
    price: 350,
    originalPrice: 500,
    stockQuantity: 200,
    category: "Fancy Crackers",
  },
  {
    id: "12",
    name: "Classic Atom Bomb (Pack of 10)",
    slug: "classic-atom-bomb-10",
    sku: "BMB-001",
    price: 100,
    originalPrice: 150,
    stockQuantity: 1000,
    category: "Bombs & Sounds",
  },
];

const SORT_OPTIONS = [
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Name: A-Z", value: "name-asc" },
];

function ProductsContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [showFilters, setShowFilters] = useState(false);

  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Sync category param from URL
  useEffect(() => {
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
  }, [categoryParam]);

  // Load categories
  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch(`${API_BASE_URL}/categories/active`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        setCategories([{ id: "all", name: "All", slug: "all" }, ...data]);
      } catch {
        setCategories(MOCK_CATEGORIES);
      }
    }
    fetchCategories();
  }, []);

  // Load products
  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.append("limit", "40");
        params.append("isActive", "true");

        if (selectedCategory !== "all") {
          const cat = categories.find((c) => c.slug === selectedCategory);
          if (cat && cat.id !== "all") {
            params.append("categoryId", cat.id);
          }
        }
        if (search) {
          params.append("search", search);
        }

        // Map sorting
        if (sortBy === "price-asc") {
          params.append("sortBy", "price");
          params.append("sortOrder", "ASC");
        } else if (sortBy === "price-desc") {
          params.append("sortBy", "price");
          params.append("sortOrder", "DESC");
        } else if (sortBy === "name-asc") {
          params.append("sortBy", "name");
          params.append("sortOrder", "ASC");
        } else {
          params.append("sortBy", "createdAt");
          params.append("sortOrder", "DESC");
        }

        const res = await fetch(`${API_BASE_URL}/products?${params.toString()}`);
        if (!res.ok) throw new Error();
        const result = await res.json();
        setProducts(result.data || result);
      } catch {
        // Fallback filter
        let filtered = MOCK_PRODUCTS.filter((p) => {
          if (
            selectedCategory !== "all" &&
            p.category.toLowerCase().replace(" ", "-") !== selectedCategory
          )
            return false;
          if (
            search &&
            !p.name.toLowerCase().includes(search.toLowerCase()) &&
            !p.sku.toLowerCase().includes(search.toLowerCase())
          )
            return false;
          return true;
        });

        if (sortBy === "price-asc")
          filtered = [...filtered].sort((a, b) => a.price - b.price);
        if (sortBy === "price-desc")
          filtered = [...filtered].sort((a, b) => b.price - a.price);
        if (sortBy === "name-asc")
          filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));

        setProducts(filtered);
      } finally {
        setLoading(false);
      }
    }

    if (categories.length > 0) {
      fetchProducts();
    }
  }, [selectedCategory, search, sortBy, categories]);

  return (
    <>
      {/* Hero banner */}
      <section className="bg-gradient-to-r from-primary to-accent py-10 md:py-14 text-white">
        <div className="container-page text-center">
          <h1 className="heading-1 text-white mb-2">Our Products</h1>
          <p className="text-white/80 max-w-lg mx-auto">
            Browse our complete collection of premium crackers. Filter by
            category, search by name, and find the perfect crackers for your
            celebration.
          </p>
        </div>
      </section>

      <section className="section-spacing text-text-primary">
        <div className="container-page">
          {/* Search + Filter bar */}
          <div className="flex flex-col md:flex-row gap-3 mb-8">
            <div className="input-icon-wrapper flex-1">
              <Search className="input-icon" />
              <input
                type="text"
                placeholder="Search products by name or SKU..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input w-full"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="btn btn-secondary btn-sm md:hidden"
              >
                <SlidersHorizontal className="w-4 h-4 mr-1" />
                Filters
              </button>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="input pr-8 text-sm appearance-none cursor-pointer"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-8">
            {/* Sidebar categories */}
            <aside
              className={`${showFilters ? "block" : "hidden"} md:block w-full md:w-56 shrink-0`}
            >
              <div className="card p-4">
                <h3 className="text-sm font-semibold text-text-primary mb-3">
                  Categories
                </h3>
                <div className="space-y-1">
                  {categories.map((cat) => (
                    <button
                      key={cat.slug}
                      onClick={() => setSelectedCategory(cat.slug)}
                      className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors cursor-pointer ${
                        selectedCategory === cat.slug
                          ? "bg-primary text-white font-medium"
                          : "text-text-secondary hover:bg-bg-secondary"
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            {/* Product list */}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-text-secondary">
                  Showing{" "}
                  <span className="font-medium text-text-primary">
                    {products.length}
                  </span>{" "}
                  products
                </p>
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-24">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : products.length === 0 ? (
                <div className="card p-12 text-center">
                  <div className="text-4xl mb-3">🔍</div>
                  <h3 className="heading-4 mb-1">No products found</h3>
                  <p className="body-small">
                    Try adjusting your search or filter criteria.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}

