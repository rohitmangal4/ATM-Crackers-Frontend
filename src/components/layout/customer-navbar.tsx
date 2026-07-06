"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useCartStore } from "@/store/cart-store";
import { useAuthStore } from "@/store/auth-store";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Categories", href: "/categories" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function CustomerNavbar() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const itemCount = useCartStore((s) => s.getItemCount());
  const loadCart = useCartStore((s) => s.loadCart);

  const { user, isAuthenticated, logout } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) {
      loadCart();
    }
  }, [isAuthenticated, loadCart]);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-border">
      <div className="container-page">
        <nav className="flex items-center justify-between h-16 md:h-18">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
              <span className="text-white font-bold text-sm">ATM</span>
            </div>
            <div className="flex flex-col">
              <span className="text-base font-semibold text-text-primary leading-tight tracking-tight">
                ATM Crackers
              </span>
              <span className="text-[10px] font-medium text-text-tertiary leading-tight hidden sm:block">
                Premium Crackers Shop
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1.5">
            {navLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2 text-sm transition-all relative ${
                    isActive
                      ? "text-primary font-bold bg-soft-red/50 rounded-lg after:absolute after:bottom-[-16px] after:left-3 after:right-3 after:h-[2.5px] after:bg-primary after:rounded-full"
                      : "font-medium text-text-secondary hover:text-text-primary hover:bg-hover-bg rounded-lg"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {/* Cart Button */}
            <Link
              href="/cart"
              className="btn-ghost p-2 rounded-xl relative"
              aria-label="Shopping cart"
              id="nav-cart-btn"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
                />
              </svg>
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4.5 h-4.5 bg-primary text-white text-[10px] font-semibold rounded-full flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* Account */}
            {isAuthenticated ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href="/profile"
                  className="btn btn-ghost btn-sm text-text-primary hover:bg-hover-bg"
                >
                  Profile
                </Link>
                {user?.role === "ADMIN" || user?.role === "STAFF" ? (
                  <Link
                    href="/admin"
                    className="btn btn-secondary btn-sm"
                  >
                    Dashboard
                  </Link>
                ) : (
                  <Link
                    href="/orders"
                    className="btn btn-secondary btn-sm"
                  >
                    My Orders
                  </Link>
                )}
                <button
                  onClick={logout}
                  className="btn btn-ghost btn-sm text-primary hover:bg-soft-red/10 cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link
                href="/signin"
                className="btn btn-primary btn-sm hidden sm:inline-flex"
                id="nav-login-btn"
              >
                Sign In
              </Link>
            )}

            {/* Mobile Menu Toggle */}
            <button
              className="lg:hidden btn-ghost p-2 rounded-xl"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
              id="nav-mobile-toggle"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {isMobileMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                  />
                )}
              </svg>
            </button>
          </div>
        </nav>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-border py-4 animate-fade-in text-text-primary">
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-4 py-2.5 text-sm rounded-lg transition-colors ${
                      isActive
                        ? "bg-primary text-white font-bold shadow-sm"
                        : "font-medium text-text-secondary hover:text-text-primary hover:bg-hover-bg"
                    }`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                );
              })}

              <div className="pt-3 mt-2 border-t border-border px-4">
                {isAuthenticated ? (
                  <div className="flex flex-col gap-2">
                    <p className="text-xs text-text-secondary font-medium">
                      Logged in as: <span className="text-text-primary">{user?.name}</span>
                    </p>
                    <Link
                      href="/profile"
                      className="btn btn-secondary w-full"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      My Profile & Addresses
                    </Link>
                    {user?.role === "ADMIN" || user?.role === "STAFF" ? (
                      <Link
                        href="/admin"
                        className="btn btn-secondary w-full"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Dashboard
                      </Link>
                    ) : (
                      <Link
                        href="/orders"
                        className="btn btn-secondary w-full"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        My Orders
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        logout();
                        setIsMobileMenuOpen(false);
                      }}
                      className="btn btn-ghost text-primary w-full border border-primary/20 cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <Link
                    href="/signin"
                    className="btn btn-primary w-full"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Sign In
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

