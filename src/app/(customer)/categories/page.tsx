import Link from "next/link";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

const EMOJIS: Record<string, string> = {
  sparklers: "✨",
  "aerial-shots": "🎆",
  "ground-spinners": "🌀",
  "flower-pots": "🌸",
  "gift-boxes": "🎁",
  "fancy-crackers": "🎇",
  "bombs-sounds": "💥",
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
      {
        name: "Sparklers",
        slug: "sparklers",
        description: "Beautiful sparklers for celebrations",
        productCount: 3,
      },
      {
        name: "Aerial Shots",
        slug: "aerial-shots",
        description: "Sky-lighting aerial fireworks",
        productCount: 3,
      },
      {
        name: "Ground Spinners",
        slug: "ground-spinners",
        description: "Spinning ground fireworks",
        productCount: 3,
      },
      {
        name: "Flower Pots",
        slug: "flower-pots",
        description: "Colorful flower pot crackers",
        productCount: 3,
      },
      {
        name: "Gift Boxes",
        slug: "gift-boxes",
        description: "Curated gift box collections",
        productCount: 3,
      },
      {
        name: "Fancy Crackers",
        slug: "fancy-crackers",
        description: "Premium fancy fireworks",
        productCount: 3,
      },
      {
        name: "Bombs & Sounds",
        slug: "bombs-sounds",
        description: "Sound crackers and atom bombs",
        productCount: 3,
      },
    ];
  }
}

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <>
      <section className="bg-gradient-to-r from-primary to-accent py-10 md:py-14 text-white">
        <div className="container-page text-center">
          <h1 className="heading-1 text-white mb-2">Shop by Category</h1>
          <p className="text-white/80 max-w-lg mx-auto">
            Browse our curated collection of premium crackers organized by
            category.
          </p>
        </div>
      </section>

      <section className="section-spacing text-text-primary">
        <div className="container-page">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat: any) => {
              const emoji = EMOJIS[cat.slug] || "🧨";
              return (
                <Link
                  key={cat.slug}
                  href={`/products?category=${cat.slug}`}
                  className="card card-interactive p-6 md:p-8 group"
                >
                  <div className="flex items-start gap-4">
                    <div className="text-4xl group-hover:scale-110 transition-transform">
                      {emoji}
                    </div>
                    <div>
                      <h2 className="heading-3 text-lg mb-1 group-hover:text-primary transition-colors">
                        {cat.name}
                      </h2>
                      <p className="body-small mb-2">
                        {cat.description ||
                          `Premium quality ${cat.name.toLowerCase()} crackers`}
                      </p>
                      <span className="text-xs font-semibold text-primary">
                        {cat.productCount ?? 0} Products →
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

