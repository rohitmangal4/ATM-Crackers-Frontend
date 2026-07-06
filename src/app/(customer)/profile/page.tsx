"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { User, Phone, Mail, MapPin, Plus, Trash2, Edit, CheckCircle, Package, LogOut, Loader2 } from "lucide-react";
import { toast } from "react-hot-toast";

interface Address {
  id: string;
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  pincode: string;
  isDefault?: boolean;
}

export default function ProfilePage() {
  const [user, setUser] = useState<{ name?: string; phone?: string; email?: string; role?: string } | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal / form state for address
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [form, setForm] = useState<Omit<Address, "id">>({
    name: "",
    phone: "",
    line1: "",
    line2: "",
    city: "Sivakasi",
    state: "Tamil Nadu",
    pincode: "",
    isDefault: false,
  });

  useEffect(() => {
    // Load stored user & addresses from localStorage / API
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        setUser({ name: "Valued Customer", phone: "+91 98765 43210" });
      }
    } else {
      setUser({ name: "Valued Customer", phone: "+91 98765 43210" });
    }

    const storedAddresses = localStorage.getItem("saved_addresses");
    if (storedAddresses) {
      try {
        setAddresses(JSON.parse(storedAddresses));
      } catch {
        setAddresses([
          {
            id: "1",
            name: "Home Address",
            phone: "+91 98765 43210",
            line1: "123 Main Bazar Street",
            line2: "Near Gandhi Statue",
            city: "Sivakasi",
            state: "Tamil Nadu",
            pincode: "626123",
            isDefault: true,
          },
        ]);
      }
    } else {
      setAddresses([
        {
          id: "1",
          name: "Home Address",
          phone: "+91 98765 43210",
          line1: "123 Main Bazar Street",
          line2: "Near Gandhi Statue",
          city: "Sivakasi",
          state: "Tamil Nadu",
          pincode: "626123",
          isDefault: true,
        },
      ]);
    }

    setLoading(false);
  }, []);

  const saveAddressesToStorage = (newList: Address[]) => {
    setAddresses(newList);
    localStorage.setItem("saved_addresses", JSON.stringify(newList));
  };

  const handleOpenAdd = () => {
    setEditingAddress(null);
    setForm({
      name: user?.name || "",
      phone: user?.phone || "",
      line1: "",
      line2: "",
      city: "Sivakasi",
      state: "Tamil Nadu",
      pincode: "",
      isDefault: addresses.length === 0,
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (addr: Address) => {
    setEditingAddress(addr);
    setForm({
      name: addr.name,
      phone: addr.phone,
      line1: addr.line1,
      line2: addr.line2 || "",
      city: addr.city,
      state: addr.state || "Tamil Nadu",
      pincode: addr.pincode,
      isDefault: !!addr.isDefault,
    });
    setIsAddModalOpen(true);
  };

  const handleDelete = (id: string) => {
    const updated = addresses.filter((a) => a.id !== id);
    saveAddressesToStorage(updated);
    toast.success("Address removed successfully");
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || form.name.length < 3) {
      toast.error("Name must be at least 3 characters");
      return;
    }
    if (!form.phone || form.phone.replace(/\D/g, "").length !== 10) {
      toast.error("Phone number must be exactly 10 digits");
      return;
    }
    if (!form.line1 || form.line1.length < 5) {
      toast.error("Line 1 address must be at least 5 characters");
      return;
    }
    if (!form.pincode || form.pincode.replace(/\D/g, "").length !== 6) {
      toast.error("Pincode must be exactly 6 digits");
      return;
    }

    if (editingAddress) {
      const updated = addresses.map((a) => {
        if (a.id === editingAddress.id) {
          return { ...form, id: a.id };
        }
        return form.isDefault ? { ...a, isDefault: false } : a;
      });
      saveAddressesToStorage(updated);
      toast.success("Address updated successfully");
    } else {
      const newId = Date.now().toString();
      const updatedList = form.isDefault
        ? addresses.map((a) => ({ ...a, isDefault: false }))
        : [...addresses];
      updatedList.push({ ...form, id: newId });
      saveAddressesToStorage(updatedList);
      toast.success("New address added successfully");
    }

    setIsAddModalOpen(false);
  };

  const handleSetDefault = (id: string) => {
    const updated = addresses.map((a) => ({
      ...a,
      isDefault: a.id === id,
    }));
    saveAddressesToStorage(updated);
    toast.success("Default address updated");
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    toast.success("Logged out successfully");
    window.location.href = "/signin";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <section className="section-spacing text-text-primary">
      <div className="container-page max-w-4xl space-y-8">
        {/* Profile Heading Card */}
        <div className="card p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-2xl border border-primary/20">
              {user?.name ? user.name[0].toUpperCase() : "U"}
            </div>
            <div>
              <h1 className="heading-2">{user?.name || "Customer Account"}</h1>
              <p className="text-sm text-text-secondary mt-1 flex items-center gap-2">
                <Phone className="w-3.5 h-3.5" /> {user?.phone || "+91 98765 43210"}
                {user?.email && (
                  <>
                    <span>•</span>
                    <Mail className="w-3.5 h-3.5" /> {user.email}
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex gap-3 w-full md:w-auto">
            <Link href="/orders" className="btn btn-secondary flex-1 md:flex-none justify-center">
              <Package className="w-4 h-4 mr-1.5" /> My Orders
            </Link>
            <button onClick={handleLogout} className="btn btn-danger flex-1 md:flex-none justify-center cursor-pointer">
              <LogOut className="w-4 h-4 mr-1.5" /> Logout
            </button>
          </div>
        </div>

        {/* Saved Delivery Addresses */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="heading-3 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" /> Saved Addresses
              </h2>
              <p className="text-xs text-text-secondary mt-1">
                Manage your shipping destinations for fast checkout.
              </p>
            </div>
            <button onClick={handleOpenAdd} className="btn btn-primary btn-sm flex items-center gap-1 cursor-pointer">
              <Plus className="w-4 h-4" /> Add Address
            </button>
          </div>

          {addresses.length === 0 ? (
            <div className="card p-8 text-center border-dashed">
              <p className="text-sm text-text-secondary">No addresses saved yet.</p>
              <button onClick={handleOpenAdd} className="btn btn-secondary btn-sm mt-3 cursor-pointer">
                Add your first address
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {addresses.map((addr) => (
                <div key={addr.id} className={`card p-5 relative flex flex-col justify-between transition-all ${addr.isDefault ? "border-primary shadow-sm bg-primary/5" : ""}`}>
                  {addr.isDefault && (
                    <span className="absolute top-4 right-4 text-[10px] font-extrabold bg-primary text-white px-2 py-0.5 rounded-full flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Default
                    </span>
                  )}
                  <div>
                    <h3 className="text-sm font-bold text-text-primary mb-1">{addr.name}</h3>
                    <p className="text-xs text-text-secondary">{addr.line1}</p>
                    {addr.line2 && <p className="text-xs text-text-secondary">{addr.line2}</p>}
                    <p className="text-xs text-text-secondary">{addr.city}, {addr.state} - {addr.pincode}</p>
                    <p className="text-xs text-text-tertiary mt-2">Phone: {addr.phone}</p>
                  </div>

                  <div className="flex items-center justify-between pt-4 mt-4 border-t border-border-light text-xs">
                    {!addr.isDefault ? (
                      <button onClick={() => handleSetDefault(addr.id)} className="text-primary hover:underline font-semibold cursor-pointer">
                        Set as Default
                      </button>
                    ) : (
                      <span className="text-text-tertiary text-[10px]">Default Address</span>
                    )}

                    <div className="flex items-center gap-2">
                      <button onClick={() => handleOpenEdit(addr)} className="p-1.5 text-text-secondary hover:text-primary rounded hover:bg-hover-bg transition-colors" title="Edit">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(addr.id)} className="p-1.5 text-text-tertiary hover:text-red-500 rounded hover:bg-hover-bg transition-colors" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Address Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-fade-in">
          <div className="card max-w-md w-full p-6 space-y-4 bg-white relative">
            <h3 className="heading-3">
              {editingAddress ? "Edit Delivery Address" : "Add New Address"}
            </h3>

            <form onSubmit={handleSaveAddress} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-text-primary mb-1 block">Recipient Name *</label>
                <input
                  type="text"
                  className="input text-sm"
                  placeholder="Full name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-text-primary mb-1 block">Phone Number *</label>
                <input
                  type="tel"
                  className="input text-sm"
                  placeholder="10 digit mobile number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-text-primary mb-1 block">Address Line 1 *</label>
                <input
                  type="text"
                  className="input text-sm"
                  placeholder="House/Flat No, Street Name"
                  value={form.line1}
                  onChange={(e) => setForm({ ...form, line1: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-text-primary mb-1 block">Address Line 2 (Optional)</label>
                <input
                  type="text"
                  className="input text-sm"
                  placeholder="Landmark, Area"
                  value={form.line2}
                  onChange={(e) => setForm({ ...form, line2: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-text-primary mb-1 block">City *</label>
                  <input
                    type="text"
                    className="input text-sm"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-text-primary mb-1 block">Pincode *</label>
                  <input
                    type="text"
                    className="input text-sm"
                    placeholder="6 digit pincode"
                    value={form.pincode}
                    onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                    required
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-text-secondary pt-2">
                <input
                  type="checkbox"
                  checked={form.isDefault}
                  onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
                  className="rounded text-primary focus:ring-primary"
                />
                <span>Set as default shipping address</span>
              </label>

              <div className="flex gap-2 pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="btn btn-secondary btn-sm flex-1 cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm flex-1 cursor-pointer">
                  {editingAddress ? "Update Address" : "Save Address"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
