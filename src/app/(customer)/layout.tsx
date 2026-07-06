import type { Metadata } from "next";
import { CustomerNavbar } from "@/components/layout/customer-navbar";
import { CustomerFooter } from "@/components/layout/customer-footer";

export const metadata: Metadata = {
  title: {
    default: "ATM Crackers — Premium Crackers Shop",
    template: "%s | ATM Crackers",
  },
};

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen">
      <CustomerNavbar />
      <main className="flex-1">{children}</main>
      <CustomerFooter />
    </div>
  );
}
