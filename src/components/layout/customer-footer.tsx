import Link from "next/link";

const footerLinks = {
  shop: [
    { label: "All Products", href: "/products" },
    { label: "Categories", href: "/categories" },
    { label: "Offers", href: "/offers" },
    { label: "Best Sellers", href: "/products?sort=best-selling" },
  ],
  support: [
    { label: "Contact Us", href: "/contact" },
    { label: "About Us", href: "/about" },
    { label: "Track Order", href: "/orders" },
    { label: "FAQs", href: "/contact#faq" },
  ],
  legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Refund Policy", href: "/refund-policy" },
    { label: "Shipping Policy", href: "/shipping-policy" },
  ],
};

export function CustomerFooter() {
  return (
    <footer className="bg-white border-t border-border">
      {/* Main Footer */}
      <div className="container-page section-spacing">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
                <span className="text-white font-bold text-sm">ATM</span>
              </div>
              <div className="flex flex-col">
                <span className="text-base font-semibold text-text-primary leading-tight">
                  ATM Crackers
                </span>
                <span className="text-[10px] font-medium text-text-tertiary leading-tight">
                  Premium Crackers Shop
                </span>
              </div>
            </Link>
            <p className="body-small max-w-xs">
              Your trusted destination for premium quality crackers. Wide range
              of products at the best prices with safe delivery.
            </p>
          </div>

          {/* Shop Links */}
          <div>
            <h3 className="label mb-4">Shop</h3>
            <ul className="space-y-2.5">
              {footerLinks.shop.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="body-small hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h3 className="label mb-4">Support</h3>
            <ul className="space-y-2.5">
              {footerLinks.support.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="body-small hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h3 className="label mb-4">Legal</h3>
            <ul className="space-y-2.5">
              {footerLinks.legal.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="body-small hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-border">
        <div className="container-page py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="caption">
            &copy; {new Date().getFullYear()} ATM Crackers. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span className="caption">Crafted with care in India</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
