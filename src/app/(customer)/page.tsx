import Link from "next/link";
import { ProductCard } from "@/components/ui/product-card";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

const EMOJIS: Record<string, string> = {
  sparklers: "✨",
  "aerial-shots": "🎆",
  "ground-spinners": "🌀",
  "flower-pots": "🌸",
  "gift-boxes": "🎁",
  "fancy-crackers": "💥",
  "bombs-sounds": "💣",
};

async function getCategories() {
  try {
    const res = await fetch(`${API_BASE_URL}/categories/active`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error();
    return await res.json();
  } catch {
    return [
      { id: "1", name: "Sparklers", slug: "sparklers" },
      { id: "2", name: "Aerial Shots", slug: "aerial-shots" },
      { id: "3", name: "Ground Spinners", slug: "ground-spinners" },
      { id: "4", name: "Flower Pots", slug: "flower-pots" },
      { id: "5", name: "Gift Boxes", slug: "gift-boxes" },
    ];
  }
}

async function getFeaturedProducts() {
  try {
    const res = await fetch(`${API_BASE_URL}/products/featured?limit=4`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error();
    return await res.json();
  } catch {
    return [
      {
        id: "3",
        name: "Sky Shot 7 in 1",
        slug: "sky-shot-7-in-1",
        sku: "AER-001",
        price: 850,
        originalPrice: 1200,
        stockQuantity: 100,
        isFeatured: true,
        category: "Aerial Shots",
      },
      {
        id: "9",
        name: "Sparkle Deluxe Gift Box",
        slug: "sparkle-deluxe-gift-box",
        sku: "GFT-001",
        price: 2500,
        originalPrice: 3500,
        stockQuantity: 50,
        isFeatured: true,
        category: "Gift Boxes",
      },
      {
        id: "5",
        name: "Ground Chakra Supreme",
        slug: "ground-chakra-supreme",
        sku: "GRD-001",
        price: 320,
        originalPrice: 500,
        stockQuantity: 400,
        isFeatured: true,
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
        isFeatured: true,
        category: "Flower Pots",
      },
    ];
  }
}

async function getBanners(placement: string) {
  try {
    const res = await fetch(`${API_BASE_URL}/banners/placement/${placement}`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error();
    return await res.json();
  } catch {
    return [];
  }
}

export default async function CustomerHomePage() {
  const categories = await getCategories();
  const featuredProducts = await getFeaturedProducts();
  const heroBanners = await getBanners("HERO");
  const promoBanners = await getBanners("PROMO");

  const activeHero = heroBanners.find((b: any) => b.isActive) || heroBanners[0];

  return (
    <>
      {/* ========== HERO SECTION ========== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-white via-soft-red/30 to-white text-text-primary">
        <div className="container-page py-16 md:py-24 lg:py-28">
          {activeHero ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="animate-slide-in">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-soft-red rounded-full mb-6">
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse"></span>
                  <span className="text-xs font-semibold text-primary tracking-wide uppercase font-sans">
                    Campaign Live
                  </span>
                </div>
                <h1 className="heading-display text-4xl sm:text-5xl md:text-6xl mb-6">
                  {activeHero.title}
                </h1>
                <p className="body-large mb-8 text-text-secondary">
                  Experience standard-certified, premium quality fireworks from Sivakasi. Handpicked safely for family celebrations.
                </p>
                {activeHero.linkUrl && (
                  <Link href={activeHero.linkUrl} className="btn btn-primary btn-xl shadow-md">
                    Shop Deals Now
                  </Link>
                )}
              </div>
              <div className="w-full aspect-[16/10] rounded-2xl overflow-hidden border border-border bg-bg-tertiary shadow-lg relative flex items-center justify-center animate-fade-in">
                {activeHero.imageUrl ? (
                  <img
                    src={activeHero.imageUrl}
                    alt={activeHero.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-8xl">🧨</span>
                )}
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-soft-red rounded-full mb-6">
                <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse"></span>
                <span className="text-xs font-semibold text-primary tracking-wide uppercase">
                  Festival Season Sale — Up to 50% Off
                </span>
              </div>
              <h1 className="heading-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl mb-6">
                Premium Crackers,{" "}
                <span className="text-primary">Unbeatable Prices</span>
              </h1>
              <p className="body-large max-w-xl mx-auto mb-8">
                Discover our curated collection of high-quality crackers. Safe,
                certified, and delivered right to your doorstep.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link href="/products" className="btn btn-primary btn-xl">
                  Shop Now
                </Link>
                <Link href="/categories" className="btn btn-secondary btn-xl">
                  Browse Categories
                </Link>
              </div>
            </div>
          )}
        </div>
        {/* Decorative blobs */}
        <div className="absolute top-20 -left-20 w-72 h-72 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 -right-20 w-96 h-96 bg-accent/5 rounded-full blur-3xl"></div>
      </section>

      {/* ========== FEATURED CATEGORIES ========== */}
      <section className="section-spacing bg-white">
        <div className="container-page">
          <div className="text-center mb-12">
            <p className="caption uppercase tracking-widest text-primary mb-2">
              Categories
            </p>
            <h2 className="heading-2">Shop by Category</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
            {categories.slice(0, 5).map((category: any) => {
              const emoji = EMOJIS[category.slug] || "🧨";
              return (
                <Link
                  key={category.slug}
                  href={`/products?category=${category.slug}`}
                  className="card card-interactive p-6 md:p-8 text-center group"
                >
                  <div className="text-3xl md:text-4xl mb-3 group-hover:scale-110 transition-transform">
                    {emoji}
                  </div>
                  <h3 className="text-sm font-semibold text-text-primary">
                    {category.name}
                  </h3>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========== BEST SELLING PRODUCTS ========== */}
      <section className="section-spacing bg-bg-secondary">
        <div className="container-page">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="caption uppercase tracking-widest text-primary mb-2">
                Trending
              </p>
              <h2 className="heading-2">Best Selling Products</h2>
            </div>
            <Link
              href="/products"
              className="btn btn-secondary btn-sm hidden sm:inline-flex"
            >
              View All
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredProducts.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ========== FESTIVAL OFFERS ========== */}
      <section className="section-spacing bg-white">
        <div className="container-page">
          <div className="text-center mb-12">
            <p className="caption uppercase tracking-widest text-primary mb-2">
              Limited Time
            </p>
            <h2 className="heading-2">Festival Offers</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {promoBanners.length > 0 ? (
              promoBanners.slice(0, 2).map((banner: any, idx: number) => {
                const bgStyle = banner.imageUrl
                  ? {
                      backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.7), rgba(0,0,0,0.5)), url(${banner.imageUrl})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }
                  : undefined;
                return (
                  <div
                    key={banner.id}
                    style={bgStyle}
                    className={`card overflow-hidden p-8 md:p-10 text-white min-h-[220px] flex flex-col justify-center relative bg-gradient-to-br ${
                      idx === 0
                        ? "from-primary to-accent"
                        : "from-text-primary to-gray-800"
                    }`}
                  >
                    <p className="text-xs font-semibold opacity-90 mb-2 uppercase tracking-wider">
                      Promo Campaign
                    </p>
                    <h3 className="text-2xl md:text-3xl font-extrabold mb-3 leading-tight">
                      {banner.title}
                    </h3>
                    <p className="text-xs opacity-85 mb-6 max-w-sm">
                      Exclusive seasonal deals valid for a limited time. Grab Sivakasi quality stock today.
                    </p>
                    {banner.linkUrl && (
                      <Link
                        href={banner.linkUrl}
                        className="btn bg-white text-text-primary btn-sm hover:bg-white/90 self-start"
                      >
                        Shop the Offer
                      </Link>
                    )}
                  </div>
                );
              })
            ) : (
              <>
                <div className="card overflow-hidden bg-gradient-to-br from-primary to-accent p-8 md:p-10 text-white">
                  <p className="text-sm font-semibold opacity-90 mb-2 uppercase tracking-wider">
                    Festival Special
                  </p>
                  <h3 className="text-2xl md:text-3xl font-bold mb-3">
                    Flat 40% Off on Gift Boxes
                  </h3>
                  <p className="text-sm opacity-80 mb-6 max-w-sm">
                    Curated premium gift boxes perfect for celebrations. Limited
                    stock available.
                  </p>
                  <Link
                    href="/products?category=gift-boxes"
                    className="btn bg-white text-primary btn-lg hover:bg-white/90"
                  >
                    Shop the Offer
                  </Link>
                </div>
                <div className="card overflow-hidden bg-gradient-to-br from-text-primary to-gray-800 p-8 md:p-10 text-white">
                  <p className="text-sm font-semibold opacity-90 mb-2 uppercase tracking-wider">
                    Bulk Discount
                  </p>
                  <h3 className="text-2xl md:text-3xl font-bold mb-3">
                    Buy More, Save More
                  </h3>
                  <p className="text-sm opacity-80 mb-6 max-w-sm">
                    Get up to 60% off on bulk orders. Perfect for events and
                    community celebrations.
                  </p>
                  <Link
                    href="/products"
                    className="btn bg-white text-text-primary btn-lg hover:bg-white/90"
                  >
                    Start Shopping
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ========== WHY CHOOSE US ========== */}
      <section className="section-spacing bg-bg-secondary text-text-primary">
        <div className="container-page">
          <div className="text-center mb-12">
            <p className="caption uppercase tracking-widest text-primary mb-2">
              Why ATM Crackers
            </p>
            <h2 className="heading-2">The ATM Promise</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: "M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z",
                title: "Safety Certified",
                desc: "All products are tested and certified for safe usage",
              },
              {
                icon: "M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12",
                title: "Fast Delivery",
                desc: "Prompt delivery with secure packaging to your doorstep",
              },
              {
                icon: "M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z",
                title: "Best Prices",
                desc: "Wholesale rates with unmatched discounts and offers",
              },
              {
                icon: "M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z",
                title: "Premium Quality",
                desc: "Handpicked premium products from trusted manufacturers",
              },
            ].map((feature) => (
              <div key={feature.title} className="card p-6 text-center">
                <div className="w-12 h-12 rounded-xl bg-soft-red flex items-center justify-center mx-auto mb-4">
                  <svg
                    className="w-6 h-6 text-primary"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d={feature.icon}
                    />
                  </svg>
                </div>
                <h3 className="heading-4 text-base mb-2">{feature.title}</h3>
                <p className="body-small">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== CUSTOMER TRUST ========== */}
      <section className="section-spacing bg-white text-text-primary">
        <div className="container-page">
          <div className="text-center mb-12">
            <p className="caption uppercase tracking-widest text-primary mb-2">
              Trusted by Thousands
            </p>
            <h2 className="heading-2">What Our Customers Say</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: "Rajesh Kumar",
                review:
                  "Excellent quality crackers at amazing prices. The delivery was super fast and everything was packed securely. Will order again!",
                rating: 5,
              },
              {
                name: "Priya Sharma",
                review:
                  "Best online crackers shop I've found. The gift box collection is premium quality. My family loved every product.",
                rating: 5,
              },
              {
                name: "Arjun Patel",
                review:
                  "Great selection and unbeatable prices. The bulk discount made it perfect for our community Diwali celebration.",
                rating: 5,
              },
            ].map((testimonial) => (
              <div key={testimonial.name} className="card p-6">
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <svg
                      key={i}
                      className="w-4 h-4 text-warning"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="body-small mb-4 italic">
                  &ldquo;{testimonial.review}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-bg-tertiary flex items-center justify-center">
                    <span className="text-xs font-semibold text-text-secondary">
                      {testimonial.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-text-primary">
                    {testimonial.name}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== CONTACT CTA ========== */}
      <section className="section-spacing bg-bg-secondary text-text-primary">
        <div className="container-page">
          <div className="card p-8 md:p-12 text-center max-w-2xl mx-auto">
            <h2 className="heading-2 mb-3">Need Help Choosing?</h2>
            <p className="body-large mb-6">
              Our team is here to help you pick the perfect crackers for any
              celebration. Get in touch with us!
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/contact" className="btn btn-primary btn-lg">
                Contact Us
              </Link>
              <a href="tel:+919876543210" className="btn btn-secondary btn-lg">
                Call: +91 98765 43210
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
