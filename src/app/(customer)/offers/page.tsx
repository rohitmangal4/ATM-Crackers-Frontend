import Link from "next/link";
import { Percent, Calendar, Tag, CheckCircle, ShoppingBag, ArrowRight } from "lucide-react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

// Mock Fallbacks
const MOCK_OFFERS = [
  {
    id: "1",
    title: "Diwali Dhamaka Sparklers Offer",
    description: "Flat 20% discount on all items in the Sparklers category. Enjoy safety-certified colorful sparklers with family.",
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
    description: "Special 15% discount on the flagship Sky Shot 7 in 1 product. Safe, certified multi-shot aerial view.",
    discountPercent: 15,
    applicableType: "PRODUCT",
    applicableId: "3",
    startDate: "2026-06-01T00:00:00.000Z",
    endDate: "2026-07-31T00:00:00.000Z",
    isActive: true,
  },
];

const MOCK_PRODUCTS = [
  { id: "3", name: "Sky Shot 7 in 1", slug: "sky-shot-7-in-1" },
];

const MOCK_CATEGORIES = [
  { id: "1", name: "Sparklers", slug: "sparklers" },
];

async function getActiveOffers() {
  try {
    const res = await fetch(`${API_BASE_URL}/offers/active`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error();
    return await res.json();
  } catch {
    return MOCK_OFFERS;
  }
}

async function getProducts() {
  try {
    const res = await fetch(`${API_BASE_URL}/products?limit=100`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error();
    const data = await res.json();
    return data?.data || [];
  } catch {
    return MOCK_PRODUCTS;
  }
}

async function getCategories() {
  try {
    const res = await fetch(`${API_BASE_URL}/categories`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error();
    return await res.json();
  } catch {
    return MOCK_CATEGORIES;
  }
}

export default async function OffersPage() {
  const activeOffers = await getActiveOffers();
  const products = await getProducts();
  const categories = await getCategories();

  const getLinkTarget = (type: string, id: string | null) => {
    if (type === "CATEGORY") {
      const cat = categories.find((c: any) => c.id === id);
      return cat ? `/products?category=${cat.slug}` : "/products";
    }
    if (type === "PRODUCT") {
      const prod = products.find((p: any) => p.id === id);
      return prod ? `/products/${prod.slug}` : "/products";
    }
    return "/products";
  };

  const getApplicableLabel = (type: string, id: string | null) => {
    if (type === "ALL") return "Storewide Discount";
    if (type === "CATEGORY") {
      const cat = categories.find((c: any) => c.id === id);
      return cat ? `Applicable on Category: ${cat.name}` : "Applicable on Category";
    }
    if (type === "PRODUCT") {
      const prod = products.find((p: any) => p.id === id);
      return prod ? `Applicable on: ${prod.name}` : "Applicable on Product";
    }
    return "Discount Offer";
  };

  return (
    <div className="container-page py-12 md:py-16 animate-fade-in text-text-primary">
      {/* Page Header */}
      <div className="text-center max-w-2xl mx-auto mb-16">
        <div className="inline-flex items-center justify-center p-3 bg-soft-red rounded-2xl mb-4 shadow-sm text-primary">
          <Percent className="w-8 h-8" />
        </div>
        <h1 className="heading-1 text-3xl sm:text-4xl md:text-5xl mb-4">
          Exclusive Promotions & Deals
        </h1>
        <p className="body-large text-text-secondary">
          Maximize your festival celebration savings! Check out our active, verified seasonal campaign discount rates.
        </p>
      </div>

      {/* Offers Grid */}
      {activeOffers.length === 0 ? (
        <div className="card p-16 text-center max-w-md mx-auto">
          <Tag className="w-12 h-12 text-text-terary mx-auto mb-4 opacity-40" />
          <h3 className="heading-3 mb-2">No Active Offers</h3>
          <p className="body-medium text-text-secondary mb-6">
            We don't have any discount offers running right now. Check back soon or register to get SMS alerts on upcoming campaigns!
          </p>
          <Link href="/products" className="btn btn-primary btn-sm">
            Browse All Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {activeOffers.map((offer: any) => {
            const label = getApplicableLabel(offer.applicableType, offer.applicableId);
            const targetUrl = getLinkTarget(offer.applicableType, offer.applicableId);

            return (
              <div
                key={offer.id}
                className="card flex flex-col sm:flex-row overflow-hidden border border-border group hover:shadow-lg transition-all duration-300 bg-white"
              >
                {/* Left Side Discount Banner */}
                <div className="bg-gradient-to-br from-primary to-accent text-white p-6 sm:w-44 shrink-0 flex flex-col items-center justify-center text-center relative">
                  <div className="text-3xl font-extrabold">{offer.discountPercent}%</div>
                  <div className="text-xs uppercase font-semibold tracking-wider mt-1 opacity-90">
                    Discount
                  </div>
                  {/* Decorative circles */}
                  <div className="absolute -top-6 -left-6 w-12 h-12 bg-white/10 rounded-full"></div>
                  <div className="absolute -bottom-6 -right-6 w-12 h-12 bg-white/10 rounded-full"></div>
                </div>

                {/* Right Side Details */}
                <div className="p-6 flex flex-col flex-1 justify-between">
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-widest text-primary">
                        {offer.applicableType === "ALL" && <Tag className="w-3.5 h-3.5" />}
                        {offer.applicableType === "CATEGORY" && <CheckCircle className="w-3.5 h-3.5" />}
                        {offer.applicableType === "PRODUCT" && <ShoppingBag className="w-3.5 h-3.5" />}
                        {label}
                      </span>
                      <h3 className="heading-3 text-lg font-bold group-hover:text-primary transition-colors">
                        {offer.title}
                      </h3>
                    </div>

                    {offer.description && (
                      <p className="text-sm text-text-secondary leading-relaxed line-clamp-3">
                        {offer.description}
                      </p>
                    )}

                    <div className="flex items-center gap-1.5 text-xs text-text-tertiary">
                      <Calendar className="w-4 h-4 shrink-0" />
                      <span>
                        Valid until {new Date(offer.endDate).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>

                  <Link
                    href={targetUrl}
                    className="btn btn-secondary btn-sm flex items-center gap-1.5 w-fit mt-6 group-hover:bg-primary group-hover:text-white transition-colors"
                  >
                    Shop Deal
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bonus Coupon Section */}
      <div className="mt-20 card p-8 md:p-12 bg-bg-secondary border border-border flex flex-col md:flex-row items-center justify-between gap-8 max-w-4xl mx-auto">
        <div className="space-y-2 text-center md:text-left">
          <h2 className="heading-2 text-2xl">Have a Promo Coupon Code?</h2>
          <p className="body-medium text-text-secondary max-w-lg">
            Apply discount codes directly on the Checkout page or present them to in-store cashiers to get flat rate reductions on bulk billing!
          </p>
        </div>
        <Link href="/products" className="btn btn-primary btn-xl shrink-0">
          Shop Now & Save
        </Link>
      </div>
    </div>
  );
}
