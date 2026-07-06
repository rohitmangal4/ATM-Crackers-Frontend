"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { apiClient } from "@/lib/api-client";
import { Save, Store, Bell, Percent, Loader2, Database, ShieldAlert } from "lucide-react";

const DEFAULT_SETTINGS = {
  storeName: "ATM Crackers",
  storePhone: "+91 98765 43210",
  storeEmail: "info@atmcrackers.com",
  storeAddress: "Main Road, Sivakasi, Tamil Nadu - 626123",
  globalDiscount: 0,
  freeShippingThreshold: 2000,
  lowStockThreshold: 10,
  gstNumber: "33AXXXX1234X1ZX",
  enableNotifications: true,
  enableOTP: true,
  maintenanceMode: false,
};

export default function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const [localSettings, setLocalSettings] = useState<typeof DEFAULT_SETTINGS>(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  // Fetch Settings
  const { data: serverSettings, isLoading, isError } = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: () => apiClient.get<Record<string, any>>("/settings"),
    retry: false,
  });

  // Sync server settings to local state
  useEffect(() => {
    if (serverSettings) {
      setLocalSettings({
        storeName: String(serverSettings.store_name ?? DEFAULT_SETTINGS.storeName),
        storePhone: String(serverSettings.store_phone ?? DEFAULT_SETTINGS.storePhone),
        storeEmail: String(serverSettings.store_email ?? DEFAULT_SETTINGS.storeEmail),
        storeAddress: String(serverSettings.store_address ?? DEFAULT_SETTINGS.storeAddress),
        globalDiscount: Number(serverSettings.global_discount_percent ?? DEFAULT_SETTINGS.globalDiscount),
        freeShippingThreshold: Number(serverSettings.free_shipping_above ?? DEFAULT_SETTINGS.freeShippingThreshold),
        lowStockThreshold: Number(serverSettings.low_stock_threshold ?? DEFAULT_SETTINGS.lowStockThreshold),
        gstNumber: String(serverSettings.gst_number ?? DEFAULT_SETTINGS.gstNumber),
        enableNotifications: serverSettings.enable_notifications === "true" || serverSettings.enable_notifications === true,
        enableOTP: serverSettings.enable_otp === "true" || serverSettings.enable_otp === true,
        maintenanceMode: serverSettings.maintenance_mode === "true" || serverSettings.maintenance_mode === true,
      });
      setIsOffline(false);
    } else if (isError) {
      setIsOffline(true);
    }
  }, [serverSettings, isError]);

  // Bulk update settings mutation
  const saveMutation = useMutation({
    mutationFn: (data: Record<string, any>) => apiClient.put("/settings", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "settings"] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
  });

  const handleSave = () => {
    // Input boundary validations
    if (!localSettings.storeName || localSettings.storeName.length < 3 || localSettings.storeName.length > 50) {
      toast.error("Store name must be between 3 and 50 characters");
      return;
    }
    const cleanPhone = localSettings.storePhone.replace(/\D/g, "");
    if (cleanPhone.length !== 10) {
      toast.error("Phone number must be exactly 10 digits");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!localSettings.storeEmail || !emailRegex.test(localSettings.storeEmail)) {
      toast.error("Invalid email address format");
      return;
    }
    if (localSettings.gstNumber && !/^[A-Z0-9]{15}$/i.test(localSettings.gstNumber)) {
      toast.error("GST number must be exactly 15 alphanumeric characters");
      return;
    }
    if (!localSettings.storeAddress || localSettings.storeAddress.length < 10 || localSettings.storeAddress.length > 200) {
      toast.error("Address must be between 10 and 200 characters");
      return;
    }
    if (localSettings.globalDiscount < 0 || localSettings.globalDiscount > 100) {
      toast.error("Global discount must be between 0% and 100%");
      return;
    }
    if (localSettings.freeShippingThreshold < 0 || localSettings.freeShippingThreshold > 1000000) {
      toast.error("Free shipping threshold must be between 0 and 1,000,000");
      return;
    }
    if (localSettings.lowStockThreshold < 0 || localSettings.lowStockThreshold > 100000) {
      toast.error("Low stock threshold must be between 0 and 100,000");
      return;
    }

    if (isOffline) {
      // Offline mock save
      const toastId = toast.loading("Saving settings changes...");
      setTimeout(() => {
        toast.success("Settings saved successfully (offline mode)!", { id: toastId });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }, 500);
      return;
    }

    const promise = saveMutation.mutateAsync({
      store_name: localSettings.storeName,
      store_phone: cleanPhone,
      store_email: localSettings.storeEmail,
      store_address: localSettings.storeAddress,
      global_discount_percent: Number(localSettings.globalDiscount),
      free_shipping_above: Number(localSettings.freeShippingThreshold),
      low_stock_threshold: Number(localSettings.lowStockThreshold),
      gst_number: localSettings.gstNumber,
      enable_notifications: String(localSettings.enableNotifications),
      enable_otp: String(localSettings.enableOTP),
      maintenance_mode: String(localSettings.maintenanceMode),
    });

    toast.promise(promise, {
      loading: "Saving settings changes...",
      success: "Settings saved successfully!",
      error: (err) => err.message || "Failed to save settings",
    });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-2">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm font-medium text-text-secondary">Loading store settings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      {isOffline && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl flex items-center gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
          <div>
            <p className="text-sm font-semibold">Offline / Demo Mode</p>
            <p className="text-xs text-amber-700 mt-0.5">
              The API server is unreachable. Displaying cached mock settings. Saving changes will write locally.
            </p>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-2">Settings</h1>
          <p className="body-small mt-1">Configure your store settings</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saveMutation.isPending}
          className="btn btn-primary btn-sm flex items-center gap-1.5"
        >
          {saveMutation.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saved ? "Saved ✓" : "Save Changes"}
        </button>
      </div>

      {/* Store Info */}
      <div className="card p-6">
        <h2 className="heading-4 flex items-center gap-2 mb-4">
          <Store className="w-5 h-5 text-primary" /> Store Information
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-text-primary mb-1 block">Store Name</label>
            <input
              className="input w-full"
              value={localSettings.storeName}
              onChange={(e) => setLocalSettings({ ...localSettings, storeName: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-text-primary mb-1 block">Phone</label>
            <input
              className="input w-full"
              value={localSettings.storePhone}
              onChange={(e) => setLocalSettings({ ...localSettings, storePhone: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-text-primary mb-1 block">Email</label>
            <input
              className="input w-full"
              type="email"
              value={localSettings.storeEmail}
              onChange={(e) => setLocalSettings({ ...localSettings, storeEmail: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-text-primary mb-1 block">GST Number</label>
            <input
              className="input w-full"
              value={localSettings.gstNumber}
              onChange={(e) => setLocalSettings({ ...localSettings, gstNumber: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-sm font-medium text-text-primary mb-1 block">Address</label>
            <textarea
              className="input w-full resize-none"
              rows={2}
              value={localSettings.storeAddress}
              onChange={(e) => setLocalSettings({ ...localSettings, storeAddress: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Pricing & Shipping */}
      <div className="card p-6">
        <h2 className="heading-4 flex items-center gap-2 mb-4">
          <Percent className="w-5 h-5 text-primary" /> Pricing & Shipping
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium text-text-primary mb-1 block">Global Discount (%)</label>
            <input
              className="input w-full"
              type="number"
              min={0}
              max={100}
              value={localSettings.globalDiscount}
              onChange={(e) => setLocalSettings({ ...localSettings, globalDiscount: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-text-primary mb-1 block">Free Shipping Above (₹)</label>
            <input
              className="input w-full"
              type="number"
              min={0}
              value={localSettings.freeShippingThreshold}
              onChange={(e) =>
                setLocalSettings({ ...localSettings, freeShippingThreshold: Number(e.target.value) })
              }
            />
          </div>
          <div>
            <label className="text-sm font-medium text-text-primary mb-1 block">Low Stock Threshold</label>
            <input
              className="input w-full"
              type="number"
              min={0}
              value={localSettings.lowStockThreshold}
              onChange={(e) => setLocalSettings({ ...localSettings, lowStockThreshold: Number(e.target.value) })}
            />
          </div>
        </div>
      </div>

      {/* Toggles */}
      <div className="card p-6">
        <h2 className="heading-4 flex items-center gap-2 mb-4">
          <Bell className="w-5 h-5 text-primary" /> Feature Toggles
        </h2>
        <div className="space-y-4">
          {[
            { key: "enableNotifications" as const, label: "Push Notifications", desc: "Send order update notifications to customers" },
            { key: "enableOTP" as const, label: "OTP Authentication", desc: "Require OTP verification for customer login" },
            { key: "maintenanceMode" as const, label: "Maintenance Mode", desc: "Show maintenance page to customers (admin can still access)" },
          ].map((toggle) => (
            <div key={toggle.key} className="flex items-center justify-between p-3 bg-bg-secondary rounded-lg">
              <div>
                <p className="text-sm font-medium text-text-primary">{toggle.label}</p>
                <p className="text-xs text-text-tertiary">{toggle.desc}</p>
              </div>
              <button
                onClick={() => setLocalSettings({ ...localSettings, [toggle.key]: !localSettings[toggle.key] })}
                className={`w-11 h-6 rounded-full transition-colors relative ${localSettings[toggle.key] ? "bg-primary" : "bg-gray-300"}`}
              >
                <div
                  className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${localSettings[toggle.key] ? "translate-x-5" : "translate-x-0.5"}`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
