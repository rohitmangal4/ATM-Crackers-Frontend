# ATM Crackers — Web Frontend

Next.js 15+ application with App Router serving both the customer-facing e-commerce site and admin dashboard.

## Route Groups

| Group        | Path Prefix    | Purpose                          |
|-------------|----------------|----------------------------------|
| `(customer)` | `/`            | Customer-facing e-commerce site  |
| `(admin)`    | `/admin`       | Admin dashboard & POS billing    |
| `(auth)`     | `/login`, etc. | Authentication pages             |

## Running Locally

```bash
npm run dev
# → http://localhost:3000
```

## Design System

All design tokens (colors, typography, shadows, radii) are defined as CSS custom properties in `src/app/globals.css` and extended into the Tailwind theme via `@theme inline`.

### Key tokens:
- `--color-primary: #C62828` (Cracker Red)
- `--color-accent: #E53935`
- Font: Inter (400/500/600/700)

Use Tailwind classes like `bg-primary`, `text-text-secondary`, `shadow-card`, etc.

## Folder Structure

```
src/
├── app/
│   ├── (customer)/     → Customer pages
│   ├── (admin)/        → Admin pages
│   ├── (auth)/         → Auth pages
│   ├── globals.css     → Design system tokens
│   └── layout.tsx      → Root layout
├── components/
│   └── layout/         → Layout shells (navbar, footer, sidebar, topbar)
├── features/           → Feature-specific components (to be added)
├── services/           → API client services (to be added)
├── hooks/              → Custom React hooks (to be added)
├── store/              → Zustand stores (to be added)
├── types/              → Frontend types (to be added)
├── utils/              → Utility functions (to be added)
└── lib/                → Third-party integrations (to be added)
```

## Dependencies

- **UI**: Tailwind CSS v4, shadcn/ui
- **State**: Zustand (client), TanStack Query (server)
- **Forms**: React Hook Form + Zod
- **Font**: Inter via `next/font/google`
