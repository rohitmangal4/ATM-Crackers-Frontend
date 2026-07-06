"use client";

import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { apiClient } from "@/lib/api-client";
import { 
  Search, Plus, Minus, Trash2, Printer, 
  ReceiptText, User, ShoppingBag, Percent, AlertCircle, Sparkles, Check, Database, Keyboard, Loader2, X
} from "lucide-react";

// Mock Fallbacks
const MOCK_PRODUCTS = [
  { id: "1", name: "10cm Color Sparklers (Box of 10)", sku: "SPK-001", price: 50, stockQuantity: 500 },
  { id: "2", name: "15cm Electric Sparklers", sku: "SPK-002", price: 80, stockQuantity: 300 },
  { id: "3", name: "Sky Shot 7 in 1", sku: "AER-001", price: 850, stockQuantity: 100 },
  { id: "4", name: "Flower Pot Supreme", sku: "FLW-001", price: 280, stockQuantity: 300 },
  { id: "5", name: "Ground Chakra Premium", sku: "GRD-001", price: 320, stockQuantity: 400 },
  { id: "6", name: "Sparkle Deluxe Gift Box", sku: "GFT-001", price: 2500, stockQuantity: 50 },
];

interface BillItem {
  productId: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  discountPercent: number; // percent
}

export default function POSBillingPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<BillItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any | null>(null);
  const [couponError, setCouponError] = useState("");
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [completedSaleOrder, setCompletedSaleOrder] = useState<any | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const customerNameRef = useRef<HTMLInputElement>(null);
  const couponInputRef = useRef<HTMLInputElement>(null);

  // Queries
  const { data: searchResultsData } = useQuery({
    queryKey: ["pos", "search", search],
    queryFn: () => apiClient.get<any[]>(`/products/search?q=${search}`),
    enabled: search.length >= 1,
    retry: false,
  });

  const { data: catalogProductsData } = useQuery({
    queryKey: ["pos", "catalog-grid", selectedCategory],
    queryFn: () => {
      const params = selectedCategory !== "all" ? { categoryId: selectedCategory } : {};
      return apiClient.get<any>("/products", { params: { ...params, limit: 24 } });
    },
    retry: false,
  });

  const { data: categoriesData } = useQuery({
    queryKey: ["pos", "categories"],
    queryFn: () => apiClient.get<any>("/categories"),
    retry: false,
  });

  // Mutations
  const completeSaleMutation = useMutation({
    mutationFn: (data: any) => apiClient.post("/billing/complete-sale", data),
    onMutate: () => {
      return { toastId: toast.loading("Processing billing transaction...") };
    },
    onSuccess: (order: any, variables, context: any) => {
      toast.success("POS transaction completed successfully!", { id: context?.toastId });
      setCompletedSaleOrder(order);
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard-metrics"] });
      queryClient.invalidateQueries({ queryKey: ["pos", "catalog-grid"] });
    },
    onError: (err: any, variables, context: any) => {
      toast.error(err.message || "Failed to complete POS billing transaction", { id: context?.toastId });
    },
  });

  const activeCatalog = catalogProductsData?.data || MOCK_PRODUCTS;
  const activeCategories = categoriesData?.data || [];
  const searchResults = search.length >= 1 ? (searchResultsData || []) : [];
  const isOffline = !catalogProductsData && !categoriesData;

  // Cart math
  const cartSubtotal = cart.reduce((sum, item) => {
    const linePrice = item.price * (1 - item.discountPercent / 100);
    return sum + linePrice * item.quantity;
  }, 0);

  const cartTotalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  let couponDiscountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountType === "PERCENT") {
      couponDiscountAmount = cartSubtotal * (Number(appliedCoupon.discountValue) / 100);
      if (appliedCoupon.maxDiscount) {
        couponDiscountAmount = Math.min(couponDiscountAmount, Number(appliedCoupon.maxDiscount));
      }
    } else {
      couponDiscountAmount = Number(appliedCoupon.discountValue);
    }
  }

  const grandTotal = Math.max(0, cartSubtotal - couponDiscountAmount);

  // Add product helper
  const addProductToCart = (product: any) => {
    setSearch("");
    const existing = cart.find((item) => item.productId === product.id);
    if (existing) {
      if (existing.quantity >= product.stockQuantity) {
        alert(`Cannot add more. Only ${product.stockQuantity} items in stock.`);
        return;
      }
      setCart(cart.map((item) => item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { 
        productId: product.id, 
        name: product.name, 
        sku: product.sku, 
        price: Number(product.price), 
        quantity: 1, 
        discountPercent: 0 
      }]);
    }
  };

  const updateQty = (productId: string, qty: number, maxStock: number) => {
    if (qty <= 0) {
      setCart(cart.filter((item) => item.productId !== productId));
    } else {
      const item = cart.find((i) => i.productId === productId);
      if (item && qty > maxStock) {
        alert(`Stock limit reached. Max available: ${maxStock}`);
        return;
      }
      setCart(cart.map((item) => item.productId === productId ? { ...item, quantity: qty } : item));
    }
  };

  const updateLineDiscount = (productId: string, discount: number) => {
    const cleanDiscount = Math.min(100, Math.max(0, discount));
    setCart(cart.map((item) => item.productId === productId ? { ...item, discountPercent: cleanDiscount } : item));
  };

  const handleApplyCoupon = async () => {
    if (!couponCode) return;
    setCouponError("");
    setValidatingCoupon(true);

    try {
      const res = await apiClient.post<any>("/coupons/validate", {
        code: couponCode,
        subtotal: cartSubtotal
      });
      setAppliedCoupon(res);
    } catch (err: any) {
      setCouponError(err.message || "Invalid coupon code");
      setAppliedCoupon(null);
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleCompleteSale = () => {
    if (cart.length === 0) return;

    if (customerPhone) {
      const cleanPhone = customerPhone.replace(/\D/g, "");
      if (cleanPhone.length !== 10) {
        toast.error("Customer phone number must be exactly 10 digits");
        return;
      }
    }

    if (customerName && (customerName.length < 3 || customerName.length > 50)) {
      toast.error("Customer name must be between 3 and 50 characters");
      return;
    }

    if (notes && notes.length > 200) {
      toast.error("Notes must not exceed 200 characters");
      return;
    }

    const normalizedPhone = customerPhone ? customerPhone.replace(/\D/g, "") : undefined;

    completeSaleMutation.mutate({
      items: cart.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        discountPercent: item.discountPercent,
      })),
      customerName: customerName || "Walk-in Customer",
      customerPhone: normalizedPhone,
      couponCode: appliedCoupon?.code || undefined,
      notes: notes || "Counter POS Sale",
    });
  };

  const handleNewSale = () => {
    setCart([]);
    setCustomerName("");
    setCustomerPhone("");
    setCouponCode("");
    setAppliedCoupon(null);
    setCouponError("");
    setNotes("");
    setCompletedSaleOrder(null);
    setSearch("");
    setTimeout(() => searchInputRef.current?.focus(), 100);
  };

  // Keyboard Shortcuts setup
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 1. Focus search: Cmd + / or Alt + S
      if ((e.metaKey && e.key === "/") || (e.altKey && e.key === "s")) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      // 2. Focus customer name: Alt + C
      if (e.altKey && e.key === "c") {
        e.preventDefault();
        customerNameRef.current?.focus();
      }
      // 3. Focus Coupon input: Alt + E
      if (e.altKey && e.key === "e") {
        e.preventDefault();
        couponInputRef.current?.focus();
      }
      // 4. Complete sale: Alt + Enter
      if (e.altKey && e.key === "Enter") {
        e.preventDefault();
        if (cart.length > 0 && !completeSaleMutation.isPending) {
          handleCompleteSale();
        }
      }
      // 5. New sale / Clear: Alt + N
      if (e.altKey && e.key === "n") {
        e.preventDefault();
        handleNewSale();
      }
      // 6. Dismiss invoice: Escape
      if (e.key === "Escape") {
        if (completedSaleOrder) {
          handleNewSale();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cart, completedSaleOrder, appliedCoupon, customerName, customerPhone, notes]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-5 animate-fade-in print:p-0 print:m-0">
      {/* Top Banner / Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
        <div>
          <h1 className="heading-2 flex items-center gap-2">
            <ReceiptText className="w-6 h-6 text-primary" /> POS Billing Terminal
          </h1>
          <p className="body-small mt-1 font-medium">Process counter walk-in sales quickly. Atomically decrements stock and prints slips.</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-bg-secondary text-text-secondary text-xs font-semibold border border-border">
            <Keyboard className="w-3.5 h-3.5" />
            <span>Shortcuts Active</span>
          </div>

          {isOffline && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-50 text-amber-700 text-xs font-semibold border border-amber-100 animate-pulse">
              <Database className="w-3.5 h-3.5" />
              <span>Offline Billing fallbacks</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 print:hidden">
        {/* Left column: product catalog & quick-add */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Search bar */}
          <div className="input-icon-wrapper">
            <Search className="input-icon !w-5 !h-5 !left-3.5" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Type product name or scan SKU... (Alt + S)"
              className="input !pl-12 py-5 w-full text-base font-medium shadow-sm focus:border-primary"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
            
            {/* Search results dropdown */}
            {search.length >= 1 && (
              <div className="absolute z-20 top-full left-0 right-0 mt-1.5 bg-white border border-border rounded-xl shadow-xl overflow-hidden max-h-72 overflow-y-auto">
                {searchResults.length === 0 ? (
                  <p className="p-4 text-sm text-text-secondary text-center">No matching products active in catalog.</p>
                ) : (
                  searchResults.map((product: any) => (
                    <button
                      key={product.id}
                      onClick={() => addProductToCart(product)}
                      className="w-full text-left px-4 py-3 hover:bg-bg-secondary transition-colors flex items-center justify-between border-b border-border-light last:border-0"
                    >
                      <div>
                        <p className="text-sm font-semibold text-text-primary">{product.name}</p>
                        <p className="text-xs text-text-tertiary mt-0.5">{product.sku} • Available Stock: {product.stockQuantity}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-primary">₹{Number(product.price).toLocaleString()}</span>
                        <Plus className="w-4 h-4 text-white bg-primary p-0.5 rounded-full shrink-0" />
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Quick-add Grid */}
          <div className="card p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <h3 className="text-sm font-bold text-text-primary flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-warning" /> Catalog Quick Pick Grid
              </h3>
              
              {/* Category pills */}
              <div className="flex gap-1.5 overflow-x-auto max-w-[60%] scrollbar-none">
                <button 
                  onClick={() => setSelectedCategory("all")}
                  className={`px-2.5 py-0.5 text-xs font-semibold rounded-full shrink-0 transition-colors ${selectedCategory === "all" ? "bg-primary text-white" : "bg-bg-secondary text-text-secondary hover:bg-bg-tertiary"}`}
                >
                  All
                </button>
                {activeCategories.map((cat: any) => (
                  <button 
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-2.5 py-0.5 text-xs font-semibold rounded-full shrink-0 transition-colors ${selectedCategory === cat.id ? "bg-primary text-white" : "bg-bg-secondary text-text-secondary hover:bg-bg-tertiary"}`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {activeCatalog.length === 0 ? (
              <p className="p-8 text-center text-sm text-text-tertiary">No products in this category.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {activeCatalog.map((product: any) => {
                  const isLowStock = product.stockQuantity <= 5;
                  const primaryImg = product.images?.find((img: any) => img.isPrimary)?.url || product.images?.[0]?.url || "";
                  const inCartItem = cart.find((i) => i.productId === product.id);

                  return (
                    <button
                      key={product.id}
                      onClick={() => addProductToCart(product)}
                      disabled={product.stockQuantity <= 0}
                      className={`text-left border p-3 rounded-xl hover:border-primary hover:shadow-md disabled:opacity-50 disabled:pointer-events-none transition-all flex flex-col justify-between min-h-[95px] relative group cursor-pointer ${
                        inCartItem ? "border-primary bg-primary/5 shadow-sm" : "border-border bg-white hover:bg-bg-secondary/40"
                      }`}
                    >
                      {inCartItem && (
                        <span className="absolute -top-2 -right-2 bg-primary text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full shadow-sm">
                          {inCartItem.quantity} in cart
                        </span>
                      )}
                      <div className="flex items-start gap-2.5">
                        {primaryImg && (
                          <div className="w-11 h-11 rounded-lg overflow-hidden border border-border-light shrink-0 bg-bg-tertiary">
                            <img src={primaryImg} alt={product.name} className="w-full h-full object-cover" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-text-primary line-clamp-2 leading-tight group-hover:text-primary transition-colors">{product.name}</p>
                          <p className="text-[10px] text-text-tertiary font-mono mt-0.5">{product.sku}</p>
                        </div>
                      </div>
                      <div className="flex items-end justify-between mt-3 pt-2 border-t border-border-light">
                        <span className="text-xs font-extrabold text-text-primary">₹{Number(product.price).toLocaleString()}</span>
                        <span className={`text-[10px] font-semibold ${isLowStock ? 'text-red-500 font-extrabold' : 'text-text-tertiary'}`}>
                          Stock: {product.stockQuantity}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Cart Item Listing - Card Based Design */}
          <div className="card overflow-hidden">
            <div className="bg-bg-secondary px-4 py-3 border-b border-border flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4 text-text-tertiary" /> Current Order Items ({cartTotalItems})
              </h3>
              {cart.length > 0 && (
                <button
                  onClick={() => setCart([])}
                  className="text-[11px] font-semibold text-red-500 hover:text-red-700 hover:underline cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>

            {cart.length === 0 ? (
              <div className="p-10 text-center">
                <ReceiptText className="w-12 h-12 text-text-tertiary mx-auto mb-3 opacity-30" />
                <p className="text-sm text-text-secondary">Your POS billing cart is empty.</p>
                <p className="text-xs text-text-tertiary mt-1">Scan barcode or click items from the grid above to add.</p>
              </div>
            ) : (
              <div className="p-4 space-y-3 max-h-[420px] overflow-y-auto">
                {cart.map((item) => {
                  const catalogProduct = activeCatalog.find((p: any) => p.id === item.productId) || item;
                  const maxStock = catalogProduct.stockQuantity || 1000;
                  const lineDiscountPrice = item.price * (1 - item.discountPercent / 100);
                  const lineTotal = Math.round(lineDiscountPrice * item.quantity);

                  return (
                    <div
                      key={item.productId}
                      className="p-3.5 bg-bg-secondary/40 rounded-xl border border-border hover:border-primary/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group relative"
                    >
                      {/* Product Metadata */}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-text-primary group-hover:text-primary transition-colors">
                          {item.name}
                        </h4>
                        <p className="text-xs text-text-tertiary font-mono mt-0.5">
                          {item.sku} • ₹{item.price.toLocaleString("en-IN")} / unit
                        </p>
                      </div>

                      {/* Controls: Quantity Stepper, Discount %, Line Total & Remove */}
                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-0 border-border-light">
                        {/* Qty controls */}
                        <div className="flex items-center gap-1 bg-white border border-border rounded-lg p-1">
                          <button
                            onClick={() => updateQty(item.productId, item.quantity - 1, maxStock)}
                            className="w-6 h-6 rounded flex items-center justify-center text-text-secondary hover:bg-bg-tertiary transition-colors cursor-pointer"
                            title="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-xs font-extrabold text-text-primary">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQty(item.productId, item.quantity + 1, maxStock)}
                            className="w-6 h-6 rounded flex items-center justify-center text-text-secondary hover:bg-bg-tertiary transition-colors cursor-pointer"
                            title="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Discount Input */}
                        <div className="w-20 relative">
                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-text-tertiary">
                            %
                          </span>
                          <input
                            type="number"
                            className="input text-center text-xs py-1 pl-2 pr-5 w-full font-semibold"
                            placeholder="Disc"
                            value={item.discountPercent || ""}
                            onChange={(e) => updateLineDiscount(item.productId, parseInt(e.target.value) || 0)}
                            min={0}
                            max={100}
                          />
                        </div>

                        {/* Line Total */}
                        <div className="text-right min-w-[70px]">
                          <span className="text-sm font-extrabold text-text-primary">
                            ₹{lineTotal.toLocaleString("en-IN")}
                          </span>
                        </div>

                        {/* Remove item */}
                        <button
                          onClick={() => setCart(cart.filter((i) => i.productId !== item.productId))}
                          className="p-1.5 text-text-tertiary hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Cart Section Footer Summary */}
            {cart.length > 0 && (
              <div className="bg-bg-secondary px-4 py-3 border-t border-border flex items-center justify-between text-xs font-semibold text-text-secondary">
                <span>Subtotal ({cartTotalItems} items)</span>
                <span className="text-sm font-extrabold text-text-primary">
                  ₹{Math.round(cartSubtotal).toLocaleString("en-IN")}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right side: summaries, cashier controls & checkout details */}
        <div className="lg:col-span-1 space-y-4">
          
          {/* Customer info card */}
          <div className="card p-5 space-y-3.5">
            <h3 className="text-sm font-bold text-text-primary flex items-center gap-1.5 border-b border-border pb-2.5">
              <User className="w-4 h-4 text-primary" /> Walk-In Customer details
            </h3>
            
            <div>
              <label className="text-[10px] font-bold text-text-tertiary mb-1 block uppercase">Customer Phone</label>
              <input 
                type="text" 
                className="input w-full text-sm" 
                placeholder="e.g. +91 98765 43210" 
                value={customerPhone} 
                onChange={(e) => setCustomerPhone(e.target.value)} 
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-text-tertiary mb-1 block uppercase">Customer Name</label>
              <input 
                ref={customerNameRef}
                type="text" 
                className="input w-full text-sm" 
                placeholder="Walk-in Customer (Alt + C)" 
                value={customerName} 
                onChange={(e) => setCustomerName(e.target.value)} 
              />
            </div>
          </div>

          {/* Coupon codes & Billing summaries */}
          <div className="card p-5 space-y-4">
            <h3 className="text-sm font-bold text-text-primary border-b border-border pb-2.5">Checkout Summary</h3>
            
            {/* Coupon field */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-text-tertiary block uppercase">Coupon code (Optional)</label>
              <div className="flex gap-2">
                <input
                  ref={couponInputRef}
                  type="text"
                  placeholder="Alt + E"
                  className="input text-sm flex-1 uppercase"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  disabled={cart.length === 0}
                />
                <button
                  onClick={handleApplyCoupon}
                  disabled={cart.length === 0 || validatingCoupon}
                  className="btn btn-secondary btn-sm shrink-0 flex items-center cursor-pointer"
                >
                  {validatingCoupon ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Apply"}
                </button>
              </div>
              {couponError && <p className="text-[10px] text-red-500 font-semibold">{couponError}</p>}
              {appliedCoupon && (
                <div className="flex items-center gap-1 bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] px-2 py-1 rounded font-semibold w-max">
                  <Check className="w-3 h-3" />
                  <span>Coupon {appliedCoupon.code} applied!</span>
                </div>
              )}
            </div>

            {/* Note text field */}
            <div>
              <label className="text-[10px] font-bold text-text-tertiary mb-1 block uppercase">Sales Note</label>
              <input 
                type="text" 
                className="input w-full text-xs" 
                placeholder="POS Counter note..." 
                value={notes} 
                onChange={(e) => setNotes(e.target.value)} 
              />
            </div>

            {/* Summary lines */}
            <div className="border-t border-border pt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-text-secondary">
                <span>Items Total</span>
                <span className="font-semibold">{cartTotalItems} items</span>
              </div>
              
              <div className="flex justify-between text-text-secondary">
                <span>Coupon Deductions</span>
                <span className="font-semibold text-red-500">-₹{Math.round(couponDiscountAmount).toLocaleString()}</span>
              </div>

              <div className="flex justify-between text-base font-bold pt-2 border-t border-border-light text-text-primary">
                <span>Grand Total</span>
                <span className="text-2xl font-extrabold text-primary">₹{Math.round(grandTotal).toLocaleString()}</span>
              </div>
            </div>

            {/* Sale Checkout Actions */}
            <div className="space-y-2 pt-2">
              <button
                onClick={handleCompleteSale}
                disabled={cart.length === 0 || completeSaleMutation.isPending}
                className="btn btn-primary btn-xl w-full flex items-center justify-center gap-2 cursor-pointer"
              >
                {completeSaleMutation.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Processing Sale...</span>
                  </>
                ) : (
                  <>
                    <ReceiptText className="w-5 h-5" />
                    <span>Complete Sale (Alt+Enter)</span>
                  </>
                )}
              </button>
              
              <button 
                onClick={handleNewSale} 
                className="btn btn-ghost btn-sm w-full text-red-500 hover:bg-red-50 cursor-pointer"
                disabled={cart.length === 0}
              >
                Clear Cart (Alt + N)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Completed Sale Slip Invoice Modal */}
      {completedSaleOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 overflow-y-auto p-4 animate-fade-in print:bg-white print:p-0 print:static print:h-auto print:w-auto">
          <div className="card max-w-xl w-full p-6 space-y-6 relative max-h-[95vh] overflow-y-auto print:shadow-none print:border-none print:max-h-none print:p-0 print:static print:w-full">
            
            {/* Close modal button */}
            <button 
              onClick={handleNewSale}
              className="absolute right-4 top-4 p-1.5 rounded-lg text-text-secondary hover:text-text-primary hover:bg-hover-bg print:hidden"
              aria-label="Dismiss receipt"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Print action headers */}
            <div className="flex items-center justify-between border-b border-border pb-4 print:hidden">
              <h3 className="text-sm font-bold text-emerald-600 flex items-center gap-1.5">
                <Check className="w-4 h-4 bg-emerald-100 rounded-full p-0.5" /> Sale Processed Successfully
              </h3>
              <div className="flex gap-2">
                <button onClick={handlePrint} className="btn btn-secondary btn-sm flex items-center cursor-pointer">
                  <Printer className="w-3.5 h-3.5 mr-1" /> Print Invoice
                </button>
                <button onClick={handleNewSale} className="btn btn-primary btn-sm cursor-pointer">
                  New Sale
                </button>
              </div>
            </div>

            {/* Print Slip Layout */}
            <div className="invoice-container border border-border/80 p-6 rounded-xl font-mono text-sm print:border-none print:p-0 print:m-0" id="receipt-slip">
              
              {/* Receipt Header */}
              <div className="text-center pb-4 border-b border-dashed border-border-dark">
                <h2 className="text-xl font-bold tracking-tight text-text-primary">ATM CRACKERS</h2>
                <p className="text-xs text-text-tertiary mt-1">Main Bazar Road, Sivakasi, TN - 626123</p>
                <p className="text-xs text-text-tertiary">Phone: +91 98765 43210</p>
              </div>

              {/* Transaction Metadata */}
              <div className="grid grid-cols-2 gap-y-1.5 text-xs py-4 border-b border-dashed border-border-dark">
                <p className="text-text-secondary">Bill Number:</p>
                <p className="font-bold text-text-primary text-right">{completedSaleOrder.orderNumber}</p>
                
                <p className="text-text-secondary">Date / Time:</p>
                <p className="text-text-primary text-right">
                  {new Date(completedSaleOrder.createdAt).toLocaleString("en-IN")}
                </p>

                <p className="text-text-secondary">Customer Name:</p>
                <p className="text-text-primary text-right">{completedSaleOrder.customerName || "Walk-in Guest"}</p>

                {completedSaleOrder.customerPhone && (
                  <>
                    <p className="text-text-secondary">Customer Phone:</p>
                    <p className="text-text-primary text-right">{completedSaleOrder.customerPhone}</p>
                  </>
                )}
              </div>

              {/* Items List */}
              <table className="w-full text-xs my-4">
                <thead>
                  <tr className="border-b border-border-dark pb-2 text-text-secondary">
                    <th className="text-left font-semibold pb-1.5">Product Name</th>
                    <th className="text-center font-semibold pb-1.5 w-10">Qty</th>
                    <th className="text-right font-semibold pb-1.5 w-20">Unit P</th>
                    <th className="text-right font-semibold pb-1.5 w-20">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dashed divide-border-light">
                  {completedSaleOrder.items?.map((item: any, idx: number) => {
                    const price = item.productPrice || 0;
                    const finalPrice = item.discountPercent > 0 ? price * (1 - item.discountPercent / 100) : price;

                    return (
                      <tr key={idx} className="py-2">
                        <td className="py-2 pr-2 text-text-primary align-top">
                          <span>{item.productName}</span>
                          {item.discountPercent > 0 && (
                            <span className="text-[10px] text-emerald-600 block">(-{item.discountPercent}% line discount)</span>
                          )}
                        </td>
                        <td className="py-2 text-center align-top text-text-primary">{item.quantity}</td>
                        <td className="py-2 text-right align-top text-text-secondary">₹{Number(price).toLocaleString()}</td>
                        <td className="py-2 text-right align-top font-bold text-text-primary">
                          ₹{Math.round(finalPrice * item.quantity).toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Invoice Totals */}
              <div className="border-t border-dashed border-border-dark pt-4 space-y-1.5 text-xs">
                <div className="flex justify-between text-text-secondary">
                  <span>Subtotal</span>
                  <span className="text-text-primary">₹{Math.round(Number(completedSaleOrder.subtotal)).toLocaleString()}</span>
                </div>
                {Number(completedSaleOrder.discountAmount) > 0 && (
                  <div className="flex justify-between text-text-secondary">
                    <span>Coupon Deductions</span>
                    <span className="text-red-500 font-semibold">-₹{Math.round(Number(completedSaleOrder.discountAmount)).toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-extrabold pt-2 border-t border-dashed border-border-dark text-text-primary">
                  <span>Grand Total</span>
                  <span className="text-base text-primary">₹{Math.round(Number(completedSaleOrder.grandTotal)).toLocaleString()}</span>
                </div>
              </div>

              {/* Receipt Footer */}
              <div className="text-center mt-6 pt-4 border-t border-dashed border-border-dark">
                <p className="text-xs text-text-secondary font-bold">ATM Crackers wishes you a safe & happy Diwali!</p>
                <p className="text-[10px] text-text-tertiary mt-1">Thank you for visiting us. Keep crackers away from flame!</p>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
