"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { apiClient } from "@/lib/api-client";
import { Search, ToggleLeft, ToggleRight, X, Mail, Phone, Calendar, User } from "lucide-react";

// Mock Fallbacks
const MOCK_CUSTOMERS = [
  { id: "1", name: "Rajesh Kumar", phone: "+91 98765 43210", email: "rajesh@email.com", isActive: true, createdAt: "2026-01-10T12:00:00.000Z" },
  { id: "2", name: "Priya Sharma", phone: "+91 87654 32109", email: "priya@email.com", isActive: true, createdAt: "2026-02-14T08:30:00.000Z" },
  { id: "3", name: "Arjun Patel", phone: "+91 76543 21098", email: "arjun@email.com", isActive: true, createdAt: "2026-03-20T15:45:00.000Z" },
  { id: "4", name: "Meena Sundaram", phone: "+91 65432 10987", email: null, isActive: true, createdAt: "2025-12-05T09:15:00.000Z" },
  { id: "5", name: "Suresh Murugan", phone: "+91 54321 09876", email: "suresh@email.com", isActive: false, createdAt: "2026-05-01T14:20:00.000Z" },
];

export default function AdminCustomersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;

  // Queries
  const { data: customersData, isLoading: loadingCustomers } = useQuery({
    queryKey: ["admin", "customers", page, search],
    queryFn: () => 
      apiClient.get<any>("/users/customers", {
        params: {
          page,
          limit,
          search: search || undefined,
        }
      }),
    retry: false,
  });

  // Mutations
  const toggleActiveMutation = useMutation({
    mutationFn: (id: string) => apiClient.patch(`/users/${id}/toggle-active`),
    onMutate: () => {
      return { toastId: toast.loading("Updating customer account status...") };
    },
    onSuccess: (data, variables, context: any) => {
      toast.success("Customer account status updated!", { id: context?.toastId });
      queryClient.invalidateQueries({ queryKey: ["admin", "customers"] });
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to update customer status", { id: context?.toastId });
    }
  });

  const activeCustomers = customersData?.data || MOCK_CUSTOMERS;
  const totalCount = customersData?.meta?.totalItems || activeCustomers.length;

  const filteredCustomers = activeCustomers.filter((c: any) => {
    if (search && !c.name.toLowerCase().includes(search.toLowerCase()) && !c.phone.includes(search) && !(c.email && c.email.toLowerCase().includes(search.toLowerCase()))) return false;
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="heading-2">Customers</h1>
        <p className="body-small mt-1">View and manage registered e-commerce and POS checkout customers.</p>
      </div>

      <div className="card p-4">
        <div className="input-icon-wrapper max-w-md">
          <Search className="input-icon" />
          <input 
            type="text" 
            placeholder="Search by name, email, or phone number..." 
            className="input w-full text-sm" 
            value={search} 
            onChange={(e) => { setSearch(e.target.value); setPage(1); }} 
          />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-bg-secondary border-b border-border">
                <th className="text-left text-xs font-semibold text-text-secondary uppercase px-4 py-3">Customer</th>
                <th className="text-left text-xs font-semibold text-text-secondary uppercase px-4 py-3">Contact Info</th>
                <th className="text-left text-xs font-semibold text-text-secondary uppercase px-4 py-3">Registered Date</th>
                <th className="text-center text-xs font-semibold text-text-secondary uppercase px-4 py-3">Active Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loadingCustomers ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-bg-tertiary" />
                        <div className="h-4 bg-bg-tertiary rounded w-28" />
                      </div>
                    </td>
                    <td className="px-4 py-4"><div className="h-4 bg-bg-tertiary rounded w-36" /></td>
                    <td className="px-4 py-4"><div className="h-4 bg-bg-tertiary rounded w-24" /></td>
                    <td className="px-4 py-4"><div className="h-6 bg-bg-tertiary rounded w-16 mx-auto" /></td>
                  </tr>
                ))
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-8 text-sm text-text-secondary">
                    No customers found matching the search.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer: any) => {
                  const initials = customer.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().substring(0, 2);

                  return (
                    <tr key={customer.id} className="hover:bg-bg-secondary/50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0">
                            <span className="text-xs font-bold text-primary">
                              {initials || <User className="w-3.5 h-3.5" />}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-text-primary">{customer.name}</p>
                            <p className="text-[10px] text-text-tertiary">ID: {customer.id.substring(0, 8)}...</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="space-y-0.5 text-xs text-text-secondary">
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-text-tertiary shrink-0" />
                            <span>{customer.phone || "No phone"}</span>
                          </div>
                          {customer.email && (
                            <div className="flex items-center gap-1.5">
                              <Mail className="w-3.5 h-3.5 text-text-tertiary shrink-0" />
                              <span>{customer.email}</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-text-secondary">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-text-tertiary shrink-0" />
                          <span>
                            {new Date(customer.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => toggleActiveMutation.mutate(customer.id)}
                          className="hover:opacity-85 transition-opacity"
                          disabled={toggleActiveMutation.isPending}
                        >
                          {customer.isActive ? (
                            <span className="badge badge-success">Active</span>
                          ) : (
                            <span className="badge badge-neutral">Disabled</span>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-border bg-bg-secondary flex items-center justify-between">
          <p className="text-xs text-text-secondary">
            Showing {filteredCustomers.length} of {totalCount} customers
          </p>
          <div className="flex gap-2">
            <button 
              className="btn btn-ghost btn-xs border border-border px-2"
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
            >
              Previous
            </button>
            <button 
              className="btn btn-ghost btn-xs border border-border px-2"
              disabled={activeCustomers.length < limit}
              onClick={() => setPage(p => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
