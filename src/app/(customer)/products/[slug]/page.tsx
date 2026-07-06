"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ShoppingCart,
  Minus,
  Plus,
  Star,
  Package,
  Shield,
  Truck,
  Loader2,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useCartStore } from "@/store/cart-store";
import { ProductCard } from "@/components/ui/product-card";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

// Mock fallbacks for offline development
const MOCK_PRODUCT = {
  id: "3",
  name: "Sky Shot 7 in 1",
  slug: "sky-shot-7-in-1",
  sku: "AER-001",
  price: 850,
  originalPrice: 1200,
  stockQuantity: 100,
  category: { name: "Aerial Shots", slug: "aerial-shots" },
  description:
    "Experience the thrill of 7 spectacular aerial shots in one package! This premium firework delivers a stunning multi-color display that lights up the night sky. Each shot produces vibrant colors including red, green, blue, gold, and silver cascading effects. Perfect for Diwali, weddings, and special celebrations. Safe to use with included safety instructions.",
  isFeatured: true,
  images: [],
  relatedProducts: [
    {
      id: "4",
      name: "Multi Color Aerial 12 Shots",
      slug: "multicolor-aerial-12",
      price: 1200,
      originalPrice: 1800,
      stockQuantity: 80,
      category: "Aerial Shots",
    },
    {
      id: "5",
      name: "Ground Chakra Supreme",
      slug: "ground-chakra-supreme",
      price: 320,
      originalPrice: 500,
      stockQuantity: 400,
      category: "Ground Spinners",
    },
    {
      id: "7",
      name: "Flower Pot Supreme",
      slug: "flower-pot-supreme",
      price: 280,
      originalPrice: 400,
      stockQuantity: 300,
      category: "Flower Pots",
    },
    {
      id: "9",
      name: "Sparkle Deluxe Gift Box",
      slug: "sparkle-deluxe-gift-box",
      price: 2500,
      originalPrice: 3500,
      stockQuantity: 50,
      category: "Gift Boxes",
    },
  ],
};

export default function ProductDetailPage() {
  const { slug } = useParams();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    async function loadProduct() {
      if (!slug) return;
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE_URL}/products/slug/${slug}`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        setProduct(data);

        // Set initial main image
        const primaryImg = data.images?.find((img: any) => img.isPrimary)?.url;
        setSelectedImage(primaryImg || data.images?.[0]?.url || null);
      } catch {
        setProduct(MOCK_PRODUCT);
        setSelectedImage(null);
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [slug]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-page py-24 text-center">
        <h2 className="heading-2 mb-2">Product Not Found</h2>
        <p className="body-large mb-6">
          The product you are looking for does not exist.
        </p>
        <Link href="/products" className="btn btn-primary">
          Back to Products
        </Link>
      </div>
    );
  }

  const displayOriginalPrice = product.originalPrice || product.price;
  const displayPrice = product.price;
  const discount =
    product.discountPercent ??
    (displayOriginalPrice > displayPrice
      ? Math.round(
          ((displayOriginalPrice - displayPrice) / displayOriginalPrice) * 100,
        )
      : 0);

  const categoryName =
    typeof product.category === "object"
      ? product.category?.name
      : product.category;
  const categorySlug =
    typeof product.category === "object"
      ? product.category?.slug
      : product.category?.toLowerCase()?.replace(" ", "-");

  const images = product.images || [];

  return (
    <section className="section-spacing text-text-primary">
      <div className="container-page">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-text-secondary mb-6">
          <Link href="/" className="hover:text-primary transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link href="/products" className="hover:text-primary transition-colors">
            Products
          </Link>
          {categoryName && (
            <>
              <span>/</span>
              <Link
                href={`/products?category=${categorySlug}`}
                className="hover:text-primary transition-colors"
              >
                {categoryName}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-text-primary font-medium">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-16">
          {/* Image gallery */}
          <div className="space-y-3">
            <div className="aspect-square bg-bg-tertiary rounded-xl relative overflow-hidden flex items-center justify-center">
              {discount > 0 && (
                <div className="absolute top-4 left-4 z-10">
                  <span className="badge badge-primary text-sm px-3 py-1">
                    {discount}% OFF
                  </span>
                </div>
              )}
              {selectedImage ? (
                <img
                  src={selectedImage}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-[120px] opacity-20">🧨</span>
              )}
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {images.map((img: any, idx: number) => (
                  <div
                    key={img.id || idx}
                    onClick={() => setSelectedImage(img.url)}
                    className={`aspect-square bg-bg-tertiary rounded-lg cursor-pointer transition-all overflow-hidden relative border ${
                      selectedImage === img.url
                        ? "border-primary ring-1 ring-primary"
                        : "border-transparent hover:border-text-secondary"
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={`${product.name} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Product info */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              {categoryName && (
                <Link
                  href={`/products?category=${categorySlug}`}
                  className="text-xs font-semibold text-primary uppercase tracking-wider hover:underline"
                >
                  {categoryName}
                </Link>
              )}
              {product.isFeatured && (
                <span className="bg-warning/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5">
                  <Star className="w-2.5 h-2.5" fill="currentColor" /> Featured
                </span>
              )}
            </div>

            <h1 className="heading-1 mb-2">{product.name}</h1>

            <p className="text-sm text-text-tertiary mb-4">SKU: {product.sku}</p>

            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-3xl font-bold text-primary">
                ₹{displayPrice}
              </span>
              {discount > 0 && (
                <>
                  <span className="text-lg text-text-tertiary line-through">
                    ₹{displayOriginalPrice}
                  </span>
                  <span className="badge badge-primary">{discount}% OFF</span>
                </>
              )}
            </div>

            <p className="text-text-secondary leading-relaxed mb-6">
              {product.description}
            </p>

            <div className="flex items-center gap-2 mb-6">
              <span
                className={`w-2 h-2 rounded-full ${
                  product.stockQuantity > 10
                    ? "bg-success"
                    : product.stockQuantity > 0
                      ? "bg-warning"
                      : "bg-red-500"
                }`}
              />
              <span className="text-sm font-medium">
                {product.stockQuantity > 10
                  ? "In Stock"
                  : product.stockQuantity > 0
                    ? `Only ${product.stockQuantity} left`
                    : "Out of Stock"}
              </span>
            </div>

            {/* Quantity + Add to Cart */}
            <div className="flex items-center gap-4 mb-8">
              <div className="flex items-center border border-border rounded-lg overflow-hidden">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-3 hover:bg-bg-secondary transition-colors cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-5 py-2 text-sm font-semibold min-w-[3rem] text-center">
                  {quantity}
                </span>
                <button
                  onClick={() =>
                    setQuantity(Math.min(product.stockQuantity, quantity + 1))
                  }
                  className="p-3 hover:bg-bg-secondary transition-colors cursor-pointer"
                  disabled={product.stockQuantity <= quantity}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button
                onClick={() =>
                  addItem(
                    {
                      id: product.id,
                      name: product.name,
                      slug: product.slug,
                      price: Number(displayPrice),
                      stockQuantity: product.stockQuantity,
                      imageUrl: selectedImage ?? undefined,
                    },
                    quantity,
                  )
                }
                className="btn btn-primary btn-lg flex-1 cursor-pointer"
                disabled={product.stockQuantity === 0}
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                Add to Cart — ₹{displayPrice * quantity}
              </button>
            </div>

            {/* Trust signals */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { icon: Shield, label: "Safety Certified" },
                { icon: Truck, label: "Fast Delivery" },
                { icon: Package, label: "Secure Packing" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col items-center gap-1.5 p-3 rounded-lg bg-bg-secondary text-center"
                >
                  <item.icon className="w-5 h-5 text-primary" />
                  <span className="text-[11px] font-medium text-text-secondary">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {product.relatedProducts && product.relatedProducts.length > 0 && (
          <div>
            <h2 className="heading-2 mb-6">You May Also Like</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {product.relatedProducts.map((p: any) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

