"use client";

import Link from "next/link";
import { ShoppingCart, Star, Minus, Plus } from "lucide-react";
import { useCartStore } from "@/store/cart-store";

export interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    sku: string;
    price: number;
    originalPrice?: number;
    discountPercent?: number;
    stockQuantity: number;
    isFeatured?: boolean;
    category?: { name: string; slug: string } | string;
    images?: Array<{ url: string; isPrimary: boolean }>;
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const cartItem = useCartStore((s) => s.items.find((i) => i.product.id === product.id));
  const updateQuantity = useCartStore((s) => s.updateQuantity);

  // Get primary image or fallback
  const primaryImage =
    product.images?.find((img) => img.isPrimary)?.url ||
    product.images?.[0]?.url;

  // Calculate discount if not provided by backend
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

  return (
    <div className="card card-interactive overflow-hidden group flex flex-col h-full">
      <Link
        href={`/products/${product.slug}`}
        className="block relative aspect-square bg-bg-tertiary overflow-hidden"
      >
        {discount > 0 && (
          <div className="absolute top-3 left-3 z-10">
            <span className="badge badge-primary">{discount}% OFF</span>
          </div>
        )}
        {product.isFeatured && (
          <div className="absolute top-3 right-3 z-10">
            <span className="bg-warning/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5">
              <Star className="w-2.5 h-2.5" fill="currentColor" /> Featured
            </span>
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center">
          {primaryImage ? (
            <img
              src={primaryImage}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <span className="text-6xl opacity-20 group-hover:scale-110 transition-transform duration-300">
              🧨
            </span>
          )}
        </div>
      </Link>

      <div className="p-4 flex flex-col flex-1">
        {categoryName && (
          <p className="text-[10px] font-medium text-text-tertiary uppercase tracking-wider mb-1">
            {categoryName}
          </p>
        )}
        <Link href={`/products/${product.slug}`} className="block mb-1">
          <h3 className="text-sm font-semibold text-text-primary line-clamp-2 hover:text-primary transition-colors min-h-[40px]">
            {product.name}
          </h3>
        </Link>
        <div className="flex items-center gap-2 mb-4 mt-auto">
          <span className="text-lg font-bold text-primary">₹{displayPrice}</span>
          {discount > 0 && (
            <span className="text-sm text-text-tertiary line-through">
              ₹{displayOriginalPrice}
            </span>
          )}
        </div>
        {cartItem ? (
          <div className="flex items-center justify-between border border-border rounded-lg overflow-hidden h-9 mt-auto w-full bg-bg-secondary">
            <button
              onClick={() => updateQuantity(product.id, cartItem.quantity - 1)}
              className="px-3 h-full hover:bg-bg-tertiary transition-colors flex items-center justify-center text-text-secondary hover:text-primary cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="px-3 text-sm font-semibold text-text-primary">{cartItem.quantity}</span>
            <button
              onClick={() => updateQuantity(product.id, cartItem.quantity + 1)}
              className="px-3 h-full hover:bg-bg-tertiary transition-colors flex items-center justify-center text-text-secondary hover:text-primary cursor-pointer"
              disabled={cartItem.quantity >= product.stockQuantity}
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() =>
              addItem(
                {
                  id: product.id,
                  name: product.name,
                  slug: product.slug,
                  price: Number(displayPrice),
                  stockQuantity: product.stockQuantity,
                  imageUrl: primaryImage ?? undefined,
                },
                1,
              )
            }
            className="btn btn-primary btn-sm w-full mt-auto"
            disabled={product.stockQuantity <= 0}
          >
            <ShoppingCart className="w-3.5 h-3.5 mr-1" />
            {product.stockQuantity > 0 ? "Add to Cart" : "Out of Stock"}
          </button>
        )}
      </div>
    </div>
  );
}
