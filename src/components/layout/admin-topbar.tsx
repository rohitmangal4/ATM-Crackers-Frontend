"use client";

import { useUiStore } from "@/store/ui-store";
import { useAuthStore } from "@/store/auth-store";

export function AdminTopbar() {
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const user = useAuthStore((s) => s.user);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .substring(0, 2)
    : "AD";

  const displayName = user?.name || (user?.role === "ADMIN" ? "Admin" : "Staff");
  const displayEmail = user?.email || user?.phone || "";

  return (
    <header className="flex items-center justify-between h-16 px-6 bg-white border-b border-border shrink-0">
      {/* Left: Mobile menu + breadcrumb area */}
      <div className="flex items-center gap-3">
        {/* Mobile sidebar toggle (visible on small screens) */}
        <button
          onClick={toggleSidebar}
          className="lg:hidden btn-ghost p-2 rounded-lg cursor-pointer"
          aria-label="Toggle sidebar"
          id="admin-sidebar-toggle"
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
              d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
            />
          </svg>
        </button>

        {/* Search */}
        <div className="hidden sm:flex items-center gap-2 bg-bg-secondary rounded-lg px-3 py-2 w-72">
          <svg
            className="w-4 h-4 text-text-tertiary shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
            />
          </svg>
          <input
            type="text"
            placeholder="Search anything..."
            className="bg-transparent text-sm text-text-primary placeholder:text-text-tertiary outline-none w-full"
            id="admin-global-search"
          />
          <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium text-text-tertiary bg-white rounded border border-border-light">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        {/* Notifications */}
        <button
          className="btn-ghost p-2 rounded-lg relative"
          aria-label="Notifications"
          id="admin-notifications-btn"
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
              d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
            />
          </svg>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full"></span>
        </button>

        {/* Divider */}
        <div className="w-px h-6 bg-border mx-1"></div>

        {/* User Avatar */}
        <button
          className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-hover-bg transition-colors"
          id="admin-user-menu"
        >
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-xs font-semibold text-primary">{initials}</span>
          </div>
          <div className="hidden md:flex flex-col items-start">
            <span className="text-sm font-medium text-text-primary leading-tight">
              {displayName}
            </span>
            {displayEmail && (
              <span className="text-[11px] text-text-tertiary leading-tight">
                {displayEmail}
              </span>
            )}
          </div>
          <svg
            className="w-4 h-4 text-text-tertiary hidden md:block"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M19.5 8.25l-7.5 7.5-7.5-7.5"
            />
          </svg>
        </button>
      </div>
    </header>
  );
}
