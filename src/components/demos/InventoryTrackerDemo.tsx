import React, { useState, useEffect, useMemo } from "react";
import {
  PackagePlus,
  Pencil,
  RotateCcw,
  Search,
  ArrowDownUp,
} from "lucide-react";
import {
  INITIAL_INVENTORY_PRODUCTS,
  INITIAL_STOCK_MOVEMENTS,
  calculateInventoryDashboard,
  validateStockMovement,
  type InventoryProduct,
  type StockMovement,
} from "../../utils/demoCalculations";
import { formatINR } from "../../utils/formatting";
import { trackConversionEvent } from "../../utils/analytics";
import { downloadCsvFile } from "../../utils/csvExport";
import type { ProProductId } from "../../config/storeConfig";
import { DemoUnlockBar } from "./DemoUnlockBar";
import {
  DonutBreakdownCard,
  HorizontalBreakdownCard,
} from "../charts/DashboardCharts";

interface InventoryTrackerDemoProps {
  onUnlockPro?: (productId: ProProductId, contextSummary: string) => void;
  onCustomizeDemo?: (toolOption: string) => void;
}

const STORAGE_KEY = "simpletools_demo_inventory_v1";

interface InventoryState {
  products: InventoryProduct[];
  movements: StockMovement[];
}

function loadInitialInventoryState(): InventoryState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        Array.isArray(parsed.products) &&
        Array.isArray(parsed.movements)
      ) {
        return parsed;
      }
    }
  } catch {
    // fallback
  }
  return {
    products: INITIAL_INVENTORY_PRODUCTS,
    movements: INITIAL_STOCK_MOVEMENTS,
  };
}

export const InventoryTrackerDemo: React.FC<InventoryTrackerDemoProps> = ({
  onUnlockPro,
  onCustomizeDemo,
}) => {
  const [state, setState] = useState<InventoryState>(loadInitialInventoryState);

  // Add / Edit Product form
  const [editingProdId, setEditingProdId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState("Groceries");
  const [costPrice, setCostPrice] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [openingStock, setOpeningStock] = useState("");
  const [lowThreshold, setLowThreshold] = useState("5");
  const [prodError, setProdError] = useState<string | null>(null);

  // Stock Movement form
  const [moveProdId, setMoveProdId] = useState<string>(
    () => state.products[0]?.id ?? ""
  );
  const [moveType, setMoveType] = useState<"Received" | "Sold">("Received");
  const [moveQty, setMoveQty] = useState("5");
  const [moveDate, setMoveDate] = useState("2026-12-17");
  const [moveNote, setMoveNote] = useState("");
  const [moveError, setMoveError] = useState<string | null>(null);

  // Filter / Search
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [lowStockOnly, setLowStockOnly] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const dashboard = useMemo(
    () => calculateInventoryDashboard(state.products, state.movements),
    [state.products, state.movements]
  );

  const stockChartData = useMemo(() => {
    const inStock = dashboard.productRows.filter((r) => r.stockStatus === "In Stock").length;
    const lowStock = dashboard.productRows.filter((r) => r.stockStatus === "Low Stock").length;
    const outStock = dashboard.productRows.filter((r) => r.stockStatus === "Out of Stock").length;

    const catMap = new Map<string, number>();
    for (const r of dashboard.productRows) {
      catMap.set(r.product.category, (catMap.get(r.product.category) ?? 0) + r.costValue);
    }
    const palette = ["#635BFF", "#14B8A6", "#0F172A", "#F59E0B", "#EC4899"];
    const categorySegments = Array.from(catMap.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([cat, val], idx) => ({
        label: cat,
        value: val,
        color: palette[idx % palette.length],
        formattedValue: formatINR(val),
      }));

    return { inStock, lowStock, outStock, categorySegments };
  }, [dashboard.productRows]);

  const categories = useMemo(() => {
    const set = new Set(state.products.map((p) => p.category));
    return ["All", ...Array.from(set)];
  }, [state.products]);

  const activeCategoryFilter = categories.includes(categoryFilter)
    ? categoryFilter
    : "All";

  const filteredRows = useMemo(() => {
    return dashboard.productRows.filter((row) => {
      const q = searchQuery.trim().toLowerCase();
      if (
        q &&
        !row.product.name.toLowerCase().includes(q) &&
        !row.product.sku.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (
        activeCategoryFilter !== "All" &&
        row.product.category !== activeCategoryFilter
      ) {
        return false;
      }
      if (lowStockOnly && row.stockStatus === "In Stock") {
        return false;
      }
      return true;
    });
  }, [dashboard.productRows, searchQuery, activeCategoryFilter, lowStockOnly]);

  const resetProductForm = () => {
    setEditingProdId(null);
    setName("");
    setSku("");
    setCategory("Groceries");
    setCostPrice("");
    setSellingPrice("");
    setOpeningStock("");
    setLowThreshold("5");
    setProdError(null);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedSku = sku.trim().toUpperCase();
    const cPrice = Number(costPrice);
    const sPrice = Number(sellingPrice);
    const openQty = Number(openingStock);
    const thresh = Number(lowThreshold);

    if (trimmedName.length < 2) {
      setProdError("Enter a product name (at least 2 characters).");
      return;
    }
    if (!trimmedSku) {
      setProdError("Enter a SKU or product code.");
      return;
    }
    const duplicateSku = state.products.some(
      (p) => p.sku.toUpperCase() === trimmedSku && p.id !== editingProdId
    );
    if (duplicateSku) {
      setProdError(`SKU "${trimmedSku}" already exists.`);
      return;
    }
    if (!Number.isFinite(cPrice) || cPrice < 0 || !Number.isFinite(sPrice) || sPrice < 0) {
      setProdError("Cost price and selling price must be ₹0 or higher.");
      return;
    }
    if (!Number.isInteger(openQty) || openQty < 0) {
      setProdError("Opening stock must be a whole number (0 or higher).");
      return;
    }
    if (!Number.isInteger(thresh) || thresh < 0) {
      setProdError("Low-stock threshold must be a whole number (0 or higher).");
      return;
    }

    setProdError(null);
    if (editingProdId) {
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === editingProdId
            ? {
                ...p,
                name: trimmedName,
                sku: trimmedSku,
                category: category.trim() || "General",
                costPrice: cPrice,
                sellingPrice: sPrice,
                openingStock: openQty,
                lowStockThreshold: thresh,
              }
            : p
        ),
      }));
      resetProductForm();
    } else {
      const nextProd: InventoryProduct = {
        id: `p-${Date.now()}`,
        name: trimmedName,
        sku: trimmedSku,
        category: category.trim() || "General",
        costPrice: cPrice,
        sellingPrice: sPrice,
        openingStock: openQty,
        lowStockThreshold: thresh,
      };
      setState((prev) => ({
        ...prev,
        products: [nextProd, ...prev.products],
      }));
      setMoveProdId(nextProd.id);
      resetProductForm();
    }
  };

  const handleRecordMovement = (e: React.FormEvent) => {
    e.preventDefault();
    const row = dashboard.productRows.find((r) => r.product.id === moveProdId);
    if (!row) {
      setMoveError("Select a product first.");
      return;
    }
    const qty = Number(moveQty);
    const err = validateStockMovement(row.currentStock, moveType, qty);
    if (err) {
      setMoveError(err);
      return;
    }

    setMoveError(null);
    const nextMove: StockMovement = {
      id: `sm-${Date.now()}`,
      productId: row.product.id,
      date: moveDate || "2026-12-17",
      type: moveType,
      quantity: qty,
      note:
        moveNote.trim() ||
        (moveType === "Received" ? "Stock restock" : "Retail sale"),
    };
    setState((prev) => ({
      ...prev,
      movements: [nextMove, ...prev.movements],
    }));
    setMoveNote("");
  };

  const handleResetDemo = () => {
    trackConversionEvent("demo_reset", "inventory");
    setState({
      products: INITIAL_INVENTORY_PRODUCTS,
      movements: INITIAL_STOCK_MOVEMENTS,
    });
    setMoveProdId(INITIAL_INVENTORY_PRODUCTS[0].id);
    setMoveType("Received");
    setMoveQty("5");
    setMoveDate("2026-12-17");
    setMoveNote("");
    setSearchQuery("");
    setCategoryFilter("All");
    setLowStockOnly(false);
    setMoveError(null);
    resetProductForm();
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Reset */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#E2E8F0] pb-4">
        <div>
          <h3 className="font-display text-xl font-bold text-[#0F172A]">
            Inventory &amp; Stock Management Tracker
          </h3>
          <p className="text-xs text-[#64748B]">
            Current stock = Opening + Received − Sold. Sales exceeding available
            stock are automatically blocked.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetDemo}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 self-start whitespace-nowrap rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#635BFF] transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Reset Demo</span>
        </button>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="text-[11px] font-medium text-[#64748B]">Total Products</p>
          <p className="mt-1 font-mono-tabular text-base font-bold text-[#0F172A]">
            {dashboard.totalProducts}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="text-[11px] font-medium text-[#64748B]">Available Units</p>
          <p className="mt-1 font-mono-tabular text-base font-bold text-[#0F172A]">
            {dashboard.totalAvailableUnits}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="text-[11px] font-medium text-[#64748B]">Low-Stock Items</p>
          <p className="mt-1 font-mono-tabular text-base font-bold text-amber-700">
            {dashboard.lowStockProductsCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="text-[11px] font-medium text-[#64748B]">Out of Stock</p>
          <p className="mt-1 font-mono-tabular text-base font-bold text-red-700">
            {dashboard.outOfStockProductsCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="text-[11px] font-medium text-[#64748B]">Cost Value</p>
          <p className="mt-1 font-mono-tabular text-base font-bold text-[#0F172A]">
            {formatINR(dashboard.inventoryCostValue)}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="text-[11px] font-medium text-[#64748B]">Selling Value</p>
          <p className="mt-1 font-mono-tabular text-base font-bold text-[#16A34A]">
            {formatINR(dashboard.estimatedSellingValue)}
          </p>
        </div>
      </div>

      {/* Executive Stock Health & Category Value Graphics */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <DonutBreakdownCard
          title="SKU Stock Health Overview"
          subtitle="Live split across In Stock, Low Stock & Out of Stock items"
          centerTop={String(dashboard.totalProducts)}
          centerBottom="Active SKUs"
          segments={[
            {
              label: "In Stock",
              value: stockChartData.inStock,
              color: "#16A34A",
              formattedValue: `${stockChartData.inStock} SKUs`,
            },
            {
              label: "Low Stock",
              value: stockChartData.lowStock,
              color: "#F59E0B",
              formattedValue: `${stockChartData.lowStock} SKUs`,
            },
            {
              label: "Out of Stock",
              value: stockChartData.outStock,
              color: "#EF4444",
              formattedValue: `${stockChartData.outStock} SKUs`,
            },
          ]}
        />
        <HorizontalBreakdownCard
          title="Inventory Valuation by Category"
          subtitle="Capital tied up per product category (at cost price)"
          items={stockChartData.categorySegments}
        />
      </div>

      {/* Action Forms: Add/Edit Product + Stock Movement */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form 1: Add / Edit Product */}
        <form
          onSubmit={handleSaveProduct}
          noValidate
          className="lg:col-span-7 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-[#0F172A]">
              {editingProdId ? "Edit Product" : "Add Product"}
            </h4>
            {editingProdId && (
              <button
                type="button"
                onClick={resetProductForm}
                className="text-xs font-medium text-[#64748B] hover:text-[#0F172A]"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="demo-inv-name"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                Product Name
              </label>
              <input
                id="demo-inv-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Organic Honey 500g"
                className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A]"
              />
            </div>

            <div>
              <label
                htmlFor="demo-inv-sku"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                SKU / Code
              </label>
              <input
                id="demo-inv-sku"
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="e.g. GR-115"
                className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm font-mono-tabular text-[#0F172A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div className="col-span-2 sm:col-span-1">
              <label
                htmlFor="demo-inv-cat"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                Category
              </label>
              <input
                id="demo-inv-cat"
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-sm text-[#0F172A]"
              />
            </div>

            <div>
              <label
                htmlFor="demo-inv-cost"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                Cost (₹)
              </label>
              <input
                id="demo-inv-cost"
                type="number"
                min="0"
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value)}
                placeholder="120"
                className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-sm font-mono-tabular text-[#0F172A]"
              />
            </div>

            <div>
              <label
                htmlFor="demo-inv-sell"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                Selling (₹)
              </label>
              <input
                id="demo-inv-sell"
                type="number"
                min="0"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                placeholder="175"
                className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-sm font-mono-tabular text-[#0F172A]"
              />
            </div>

            <div>
              <label
                htmlFor="demo-inv-open"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                Opening
              </label>
              <input
                id="demo-inv-open"
                type="number"
                min="0"
                step="1"
                value={openingStock}
                onChange={(e) => setOpeningStock(e.target.value)}
                placeholder="10"
                className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-sm font-mono-tabular text-[#0F172A]"
              />
            </div>

            <div>
              <label
                htmlFor="demo-inv-thresh"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                Low Alert
              </label>
              <input
                id="demo-inv-thresh"
                type="number"
                min="0"
                step="1"
                value={lowThreshold}
                onChange={(e) => setLowThreshold(e.target.value)}
                className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-sm font-mono-tabular text-[#0F172A]"
              />
            </div>
          </div>

          {prodError && (
            <p role="alert" className="text-xs font-medium text-red-600">
              {prodError}
            </p>
          )}

          <button
            type="submit"
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#635BFF] hover:text-[#635BFF] transition-colors"
          >
            <PackagePlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{editingProdId ? "Save Product" : "Add Product"}</span>
          </button>
        </form>

        {/* Form 2: Record Stock Received / Sold */}
        <form
          onSubmit={handleRecordMovement}
          noValidate
          className="lg:col-span-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-[#0F172A]">
              Record Stock Movement
            </h4>
            <ArrowDownUp className="h-4 w-4 text-[#635BFF]" aria-hidden="true" />
          </div>

          <div>
            <label
              htmlFor="demo-move-prod"
              className="block text-xs font-medium text-[#0F172A] mb-1"
            >
              Product
            </label>
            <select
              id="demo-move-prod"
              value={moveProdId}
              onChange={(e) => {
                setMoveProdId(e.target.value);
                setMoveError(null);
              }}
              className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A]"
            >
              {dashboard.productRows.map((row) => (
                <option key={row.product.id} value={row.product.id}>
                  {row.product.name} ({row.currentStock} in stock)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="demo-move-type"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                Action
              </label>
              <select
                id="demo-move-type"
                value={moveType}
                onChange={(e) => {
                  setMoveType(e.target.value as "Received" | "Sold");
                  setMoveError(null);
                }}
                className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-sm text-[#0F172A]"
              >
                <option value="Received">Stock Received (+)</option>
                <option value="Sold">Stock Sold (−)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="demo-move-qty"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                Quantity
              </label>
              <input
                id="demo-move-qty"
                type="number"
                min="1"
                step="1"
                value={moveQty}
                onChange={(e) => {
                  setMoveQty(e.target.value);
                  setMoveError(null);
                }}
                className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-sm font-mono-tabular text-[#0F172A]"
              />
            </div>

            <div>
              <label
                htmlFor="demo-move-date"
                className="block text-xs font-medium text-[#0F172A] mb-1"
              >
                Date
              </label>
              <input
                id="demo-move-date"
                type="date"
                value={moveDate}
                onChange={(e) => setMoveDate(e.target.value)}
                className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-2 text-xs text-[#0F172A]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="demo-move-note"
              className="block text-xs font-medium text-[#0F172A] mb-1"
            >
              Notes
            </label>
            <input
              id="demo-move-note"
              type="text"
              value={moveNote}
              onChange={(e) => setMoveNote(e.target.value)}
              placeholder="Supplier batch or counter bill reference"
              className="w-full min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A]"
            />
          </div>

          {moveError && (
            <p role="alert" className="text-xs font-medium text-red-600">
              {moveError}
            </p>
          )}

          <button
            type="submit"
            className="inline-flex min-h-[42px] w-full items-center justify-center rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#635BFF] transition-colors"
          >
            Update Stock
          </button>
        </form>
      </div>

      {/* Product Stock Table */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h4 className="text-sm font-bold text-[#0F172A]">
            Product Stock Levels ({filteredRows.length})
          </h4>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search products"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name or SKU..."
                className="min-h-[36px] w-44 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-8 pr-2.5 text-xs text-[#0F172A]"
              />
            </div>

            <select
              aria-label="Filter by category"
              value={activeCategoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="min-h-[36px] rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs text-[#0F172A]"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "All" ? "All Categories" : cat}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setLowStockOnly((prev) => !prev)}
              aria-pressed={lowStockOnly}
              className={`min-h-[36px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
                lowStockOnly
                  ? "border-amber-600 bg-amber-50 text-amber-800"
                  : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A]"
              }`}
            >
              Low / Out of Stock
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                <th className="py-2 pr-2 font-semibold">Product</th>
                <th className="py-2 px-2 font-semibold">Category</th>
                <th className="py-2 px-2 font-semibold text-right">Open</th>
                <th className="py-2 px-2 font-semibold text-right">+In</th>
                <th className="py-2 px-2 font-semibold text-right">−Out</th>
                <th className="py-2 px-2 font-semibold text-right">Current</th>
                <th className="py-2 px-2 font-semibold text-right">Cost Val</th>
                <th className="py-2 px-2 font-semibold">Status</th>
                <th className="py-2 pl-2 font-semibold text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-6 text-center text-xs text-[#64748B]"
                  >
                    No products match this search or filter.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr key={row.product.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-2.5 pr-2">
                      <p className="font-semibold text-[#0F172A]">
                        {row.product.name}
                      </p>
                      <p className="text-[11px] font-mono-tabular text-[#64748B]">
                        SKU: {row.product.sku} · Cost {formatINR(row.product.costPrice)} / Sell{" "}
                        {formatINR(row.product.sellingPrice)}
                      </p>
                    </td>
                    <td className="py-2.5 px-2 text-[#475569]">
                      {row.product.category}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono-tabular text-[#64748B]">
                      {row.product.openingStock}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono-tabular text-[#16A34A]">
                      +{row.stockReceived}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono-tabular text-[#475569]">
                      −{row.stockSold}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono-tabular font-bold text-[#0F172A]">
                      {row.currentStock}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono-tabular text-[#0F172A]">
                      {formatINR(row.costValue)}
                    </td>
                    <td className="py-2.5 px-2 whitespace-nowrap font-semibold">
                      <span
                        className={
                          row.stockStatus === "Out of Stock"
                            ? "text-red-700"
                            : row.stockStatus === "Low Stock"
                              ? "text-amber-700"
                              : "text-[#16A34A]"
                        }
                      >
                        {row.stockStatus}
                      </span>
                    </td>
                    <td className="py-2.5 pl-2 text-right">
                      <button
                        type="button"
                        aria-label={`Edit ${row.product.name}`}
                        onClick={() => {
                          setEditingProdId(row.product.id);
                          setName(row.product.name);
                          setSku(row.product.sku);
                          setCategory(row.product.category);
                          setCostPrice(String(row.product.costPrice));
                          setSellingPrice(String(row.product.sellingPrice));
                          setOpeningStock(String(row.product.openingStock));
                          setLowThreshold(String(row.product.lowStockThreshold));
                          setProdError(null);
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Movement History */}
      <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3">
        <h4 className="text-sm font-bold text-[#0F172A]">
          Recent Stock Movement History
        </h4>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {state.movements.slice(0, 8).map((mv) => {
            const prod = state.products.find((p) => p.id === mv.productId);
            return (
              <div
                key={mv.id}
                className="rounded-lg border border-[#E2E8F0] bg-white p-3 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#0F172A] truncate">
                    {prod?.name ?? "Product"}
                  </span>
                  <span
                    className={`font-mono-tabular font-bold shrink-0 ${
                      mv.type === "Received"
                        ? "text-[#16A34A]"
                        : "text-[#635BFF]"
                    }`}
                  >
                    {mv.type === "Received" ? "+" : "−"}
                    {mv.quantity}
                  </span>
                </div>
                <p className="text-[#64748B] truncate">{mv.note}</p>
                <p className="text-[11px] font-mono-tabular text-[#64748B]">
                  {mv.date} · {mv.type}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <DemoUnlockBar
        demoId="inventory"
        statsSummary={`${dashboard.totalProducts} SKUs · ${dashboard.totalAvailableUnits} units · Cost Value ${formatINR(dashboard.inventoryCostValue)}`}
        csvLabel="Export Stock CSV"
        proProductId="pro-sales-inventory"
        customToolOption="Inventory & Stock Tracker"
        onExportCsv={() =>
          downloadCsvFile(
            "neatgrid-inventory-stock-export.csv",
            [
              "SKU",
              "Product Name",
              "Category",
              "Cost Price (INR)",
              "Selling Price (INR)",
              "Opening Stock",
              "Received",
              "Sold",
              "Current Stock",
              "Cost Value (INR)",
              "Status",
            ],
            filteredRows.map((row) => [
              row.product.sku,
              row.product.name,
              row.product.category,
              row.product.costPrice,
              row.product.sellingPrice,
              row.product.openingStock,
              row.stockReceived,
              row.stockSold,
              row.currentStock,
              row.costValue,
              row.stockStatus,
            ])
          )
        }
        onUnlockPro={onUnlockPro}
        onCustomizeDemo={onCustomizeDemo}
      />
    </div>
  );
};
