import type { Metadata } from "next";
import { Inter, Geist } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { QueryProvider } from "@/lib/query-provider";
import { Toaster } from "react-hot-toast";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "ATM Crackers — Premium Crackers Shop",
    template: "%s | ATM Crackers",
  },
  description:
    "Shop premium quality crackers online. Wide range of firecrackers, sparklers, aerial shots, and more. Best prices with fast delivery.",
  keywords: [
    "crackers",
    "firecrackers",
    "sparklers",
    "diwali crackers",
    "online crackers shop",
    "buy crackers online",
  ],
  authors: [{ name: "ATM Crackers" }],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "ATM Crackers",
    title: "ATM Crackers — Premium Crackers Shop",
    description:
      "Shop premium quality crackers online. Wide range of firecrackers, sparklers, aerial shots, and more.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("h-full", inter.variable, "font-sans", geist.variable)}>
      <body className="min-h-full flex flex-col font-sans antialiased">
        <QueryProvider>
          {children}
          <Toaster position="top-center" reverseOrder={false} />
        </QueryProvider>
      </body>
    </html>
  );
}
