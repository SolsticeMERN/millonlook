"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Boxes,
  ExternalLink,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  PackagePlus,
  Receipt,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Users,
  X,
} from "lucide-react";
import { MillonlookLogo } from "@/components/MillonlookLogo";
import { useStore } from "@/context/StoreContext";
import { ROLE_LABELS } from "@/lib/auth-labels";
import {
  AdminCoupon,
  AdminCustomer,
  AdminExpense,
  AdminOrder,
  AdminProduct,
  AdminStaffMember,
  AdminStaffSession,
  AdminTabKey,
  StockMovementRow,
  StockRow,
} from "@/components/admin/types";
import { OverviewTab } from "@/components/admin/OverviewTab";
import { ProductsTab } from "@/components/admin/ProductsTab";
import { StockTab } from "@/components/admin/StockTab";
import { OrdersCourierTab } from "@/components/admin/OrdersCourierTab";
import { CustomersTab } from "@/components/admin/CustomersTab";
import { CouponsTab } from "@/components/admin/CouponsTab";
import { ExpensesTab } from "@/components/admin/ExpensesTab";
import { StaffTab } from "@/components/admin/StaffTab";
import { SettingsTab } from "@/components/admin/SettingsTab";

export function AdminPortal() {
  const { refreshCatalog } = useStore();

  const [authChecked, setAuthChecked] = useState(false);
  const [staff, setStaff] = useState<AdminStaffSession | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTabKey>("overview");

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Change-password modal state
  const [pwModalOpen, setPwModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingPw, setChangingPw] = useState(false);

  // Toast notice
  const [toast, setToast] = useState<{ msg: string; isError: boolean } | null>(
    null
  );

  // Admin datasets
  const [loadingData, setLoadingData] = useState(false);
  const [metrics, setMetrics] = useState<{
    totalRevenue: number;
    totalProductSales?: number;
    totalCogs?: number;
    totalExpenses?: number;
    netProfit?: number;
    totalOrders: number;
    pendingOrdersCount: number;
    readyForCourierCount: number;
    inTransitCount: number;
    deliveredCount: number;
    highRiskCount?: number;
    totalProducts: number;
    totalStockUnits: number;
    lowStockCount: number;
    totalCustomers: number;
    activeStaffCount: number;
  } | null>(null);
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [expenses, setExpenses] = useState<AdminExpense[]>([]);
  const [lowStockVariants, setLowStockVariants] = useState<
    {
      productId: number;
      productName: string;
      variantId: string;
      colorName: string;
      sku: string;
      stockQty: number;
      lowStockThreshold: number;
      image: string;
    }[]
  >([]);
  const [recentOrders, setRecentOrders] = useState<AdminOrder[]>([]);
  const [recentMovements, setRecentMovements] = useState<StockMovementRow[]>(
    []
  );
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [stockItems, setStockItems] = useState<StockRow[]>([]);
  const [stockMovements, setStockMovements] = useState<StockMovementRow[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [staffList, setStaffList] = useState<AdminStaffMember[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [steadfastInfo, setSteadfastInfo] = useState<{
    mode: "live" | "sandbox";
    balance: number | null;
    configured: boolean;
  } | null>(null);

  const notify = useCallback((msg: string, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => {
      setToast((curr) => (curr?.msg === msg ? null : curr));
    }, 4500);
  }, []);

  const loadDashboardData = useCallback(
    async (session: AdminStaffSession) => {
      setLoadingData(true);
      const perms = session.permissions || [];
      try {
        const requests: Promise<void>[] = [];

        if (perms.includes("overview")) {
          requests.push(
            fetch("/api/admin/overview")
              .then((r) => (r.ok ? r.json() : null))
              .then((d) => {
                if (!d) return;
                setMetrics(d.metrics);
                setLowStockVariants(d.lowStockVariants || []);
                setRecentOrders(d.recentOrders || []);
                setRecentMovements(d.recentMovements || []);
              })
          );
        }

        if (perms.includes("products")) {
          requests.push(
            fetch("/api/admin/products")
              .then((r) => (r.ok ? r.json() : null))
              .then((d) => {
                if (d?.products) setProducts(d.products);
              })
          );
        }

        if (perms.includes("stock")) {
          requests.push(
            fetch("/api/admin/stock")
              .then((r) => (r.ok ? r.json() : null))
              .then((d) => {
                if (!d) return;
                setStockItems(d.items || []);
                setStockMovements(d.movements || []);
              })
          );
        }

        if (perms.includes("orders")) {
          requests.push(
            fetch("/api/admin/orders")
              .then((r) => (r.ok ? r.json() : null))
              .then((d) => {
                if (d?.orders) setOrders(d.orders);
              })
          );
        }

        if (perms.includes("courier")) {
          requests.push(
            fetch("/api/admin/courier/steadfast/balance")
              .then((r) => (r.ok ? r.json() : null))
              .then((d) => {
                if (d) setSteadfastInfo(d);
              })
          );
        }

        if (perms.includes("customers")) {
          requests.push(
            fetch("/api/admin/customers")
              .then((r) => (r.ok ? r.json() : null))
              .then((d) => {
                if (d?.customers) setCustomers(d.customers);
              })
          );
        }

        if (perms.includes("coupons")) {
          requests.push(
            fetch("/api/admin/coupons")
              .then((r) => (r.ok ? r.json() : null))
              .then((d) => {
                if (d?.coupons) setCoupons(d.coupons);
              })
          );
        }

        if (perms.includes("expenses")) {
          requests.push(
            fetch("/api/admin/expenses")
              .then((r) => (r.ok ? r.json() : null))
              .then((d) => {
                if (d?.expenses) setExpenses(d.expenses);
              })
          );
        }

        if (perms.includes("staff")) {
          requests.push(
            fetch("/api/admin/staff")
              .then((r) => (r.ok ? r.json() : null))
              .then((d) => {
                if (d?.staffList) setStaffList(d.staffList);
              })
          );
        }

        if (perms.includes("settings")) {
          requests.push(
            fetch("/api/admin/settings")
              .then((r) => (r.ok ? r.json() : null))
              .then((d) => {
                if (d?.settings) setSettings(d.settings);
              })
          );
        }

        await Promise.all(requests);
        await refreshCatalog();
      } finally {
        setLoadingData(false);
      }
    },
    [refreshCatalog]
  );

  useEffect(() => {
    let active = true;
    fetch("/api/admin/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active) return;
        if (d?.staff) {
          setStaff(d.staff);
          void loadDashboardData(d.staff);
        }
      })
      .finally(() => {
        if (active) setAuthChecked(true);
      });
    return () => {
      active = false;
    };
  }, [loadDashboardData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Sign in failed.");
        return;
      }
      setStaff(data.staff);
      setActiveTab("overview");
      await loadDashboardData(data.staff);
    } catch {
      setLoginError("Network error signing in.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    setStaff(null);
    setLoginPassword("");
  };

  const handleChangeOwnPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangingPw(true);
    try {
      const res = await fetch("/api/admin/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Failed to update password.", true);
        return;
      }
      setPwModalOpen(false);
      setCurrentPassword("");
      setNewPassword("");
      notify("Password updated and other sessions revoked.");
    } catch {
      notify("Network error updating password.", true);
    } finally {
      setChangingPw(false);
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F5F2] text-xs text-[#6B6B6B]">
        Verifying Millonlook staff session...
      </div>
    );
  }

  /* 1. Unauthenticated Login Gate */
  if (!staff) {
    return (
      <div className="min-h-screen bg-[#F7F5F2] flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md bg-white border border-[#E7E3DD] p-8 sm:p-10 shadow-sm">
          <div className="flex flex-col items-center text-center mb-8">
            <MillonlookLogo tone="dark" showTagline className="h-9 w-auto mb-5" />
            <div className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.14em] uppercase text-[#9E121D] bg-[#9E121D]/8 px-3 py-1 mb-3">
              <Lock className="w-3 h-3" />
              <span>Millonlook Backoffice</span>
            </div>
            <h1 className="font-editorial text-3xl text-[#111111]">
              Operations &amp; Courier Portal
            </h1>
            <p className="text-xs text-[#6B6B6B] mt-2 leading-relaxed">
              Manage handbags, stock levels, Bangladesh COD orders, customers, staff roles, and 1-click Steadfast parcel dispatch.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="block micro-label text-[#6B6B6B] mb-1.5">
                Staff Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="owner@millonlook.com"
                className="w-full border border-[#E7E3DD] px-3.5 py-3 text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div>
              <label className="block micro-label text-[#6B6B6B] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full border border-[#E7E3DD] px-3.5 py-3 text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>

            {loginError && (
              <p className="text-xs text-[#9E121D] bg-[#9E121D]/5 border border-[#9E121D]/25 px-3 py-2.5">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full bg-[#111111] text-white micro-label py-4 hover:bg-[#9E121D] transition-colors cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? "Signing In..." : "Sign In to Admin Portal"}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#E7E3DD] text-center">
            <Link
              href="/"
              className="text-[10px] tracking-[0.12em] uppercase text-[#6B6B6B] hover:text-[#111111]"
            >
              ← Return to Millonlook Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const perms = staff.permissions || [];
  const navItems: {
    key: AdminTabKey;
    label: string;
    perm: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }[] = [
    { key: "overview", label: "Overview", perm: "overview", icon: LayoutDashboard },
    { key: "orders", label: "Orders & Steadfast", perm: "orders", icon: ShoppingBag },
    { key: "products", label: "Upload & Products", perm: "products", icon: PackagePlus },
    { key: "stock", label: "Stock Inventory", perm: "stock", icon: Boxes },
    { key: "customers", label: "Customer CRM", perm: "customers", icon: Users },
    { key: "coupons", label: "Promo Coupons", perm: "coupons", icon: Tag },
    { key: "expenses", label: "Profit & Expenses", perm: "expenses", icon: Receipt },
    { key: "staff", label: "Staff & Roles", perm: "staff", icon: ShieldCheck },
    { key: "settings", label: "Website & Courier", perm: "settings", icon: Settings },
  ].filter((item) => perms.includes(item.perm)) as {
    key: AdminTabKey;
    label: string;
    perm: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }[];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F7F5F2] text-[#111111]">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-5 py-3.5 text-xs shadow-lg border ${
            toast.isError
              ? "bg-[#9E121D] text-white border-[#9E121D]"
              : "bg-[#111111] text-white border-[#111111]"
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Left Sidebar (Desktop) */}
      <aside className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-[#E7E3DD] flex flex-col justify-between shrink-0">
        <div>
          <div className="px-6 py-5 border-b border-[#E7E3DD] flex items-center justify-between">
            <div>
              <MillonlookLogo tone="dark" className="h-6 w-auto" />
              <p className="text-[9px] tracking-[0.16em] uppercase text-[#9E121D] mt-1">
                Atelier Admin ERP
              </p>
            </div>
            <Link
              href="/"
              target="_blank"
              className="lg:hidden inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#6B6B6B]"
            >
              <span>Store</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>

          <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveTab(item.key)}
                  className={`flex items-center gap-3 px-4 py-3 text-xs whitespace-nowrap transition-colors cursor-pointer text-left ${
                    active
                      ? "bg-[#111111] text-white font-medium"
                      : "text-[#6B6B6B] hover:text-[#111111] hover:bg-[#F7F5F2]"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Logged-in Staff Profile & Actions */}
        <div className="hidden lg:block p-5 border-t border-[#E7E3DD] space-y-3">
          <div>
            <p className="text-xs font-medium text-[#111111] truncate">
              {staff.fullName}
            </p>
            <p className="text-[10px] uppercase tracking-[0.1em] text-[#9E121D] mt-0.5">
              {ROLE_LABELS[staff.role] || staff.role}
            </p>
          </div>
          <div className="flex flex-col gap-2 pt-2">
            <Link
              href="/"
              target="_blank"
              className="w-full border border-[#E7E3DD] px-3 py-2 text-[10px] tracking-[0.12em] uppercase text-[#111111] hover:border-[#111111] flex items-center justify-between"
            >
              <span>View Live Store</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
            <button
              type="button"
              onClick={() => setPwModalOpen(true)}
              className="w-full border border-[#E7E3DD] px-3 py-2 text-[10px] tracking-[0.12em] uppercase text-[#111111] hover:border-[#111111] flex items-center justify-between cursor-pointer"
            >
              <span>Change Password</span>
              <KeyRound className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full border border-[#E7E3DD] px-3 py-2 text-[10px] tracking-[0.12em] uppercase text-[#9E121D] hover:border-[#9E121D] flex items-center justify-between cursor-pointer"
            >
              <span>Sign Out</span>
              <LogOut className="w-3 h-3" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-[#E7E3DD] px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="font-editorial text-2xl sm:text-3xl text-[#111111]">
              {navItems.find((n) => n.key === activeTab)?.label || "Overview"}
            </h1>
            <p className="text-[11px] text-[#6B6B6B]">
              Millonlook Bangladesh Operations • Signed in as {staff.fullName}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadDashboardData(staff)}
              disabled={loadingData}
              className="border border-[#E7E3DD] px-3.5 py-2 text-[10px] tracking-[0.12em] uppercase hover:border-[#111111] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loadingData ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden border border-[#E7E3DD] px-3 py-2 text-[10px] uppercase text-[#9E121D]"
            >
              Logout
            </button>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-8 flex-1">
          {activeTab === "overview" && (
            <OverviewTab
              metrics={metrics}
              lowStockVariants={lowStockVariants}
              recentOrders={recentOrders}
              recentMovements={recentMovements}
              onSwitchTab={setActiveTab}
            />
          )}

          {activeTab === "products" && (
            <ProductsTab
              products={products}
              onRefresh={() => loadDashboardData(staff)}
              onNotify={notify}
            />
          )}

          {activeTab === "stock" && (
            <StockTab
              items={stockItems}
              movements={stockMovements}
              onRefresh={() => loadDashboardData(staff)}
              onNotify={notify}
            />
          )}

          {activeTab === "orders" && (
            <OrdersCourierTab
              orders={orders}
              staffList={staffList}
              steadfastInfo={steadfastInfo}
              onRefresh={() => loadDashboardData(staff)}
              onNotify={notify}
            />
          )}

          {activeTab === "customers" && (
            <CustomersTab
              customers={customers}
              onRefresh={() => loadDashboardData(staff)}
              onNotify={notify}
            />
          )}

          {activeTab === "coupons" && (
            <CouponsTab
              coupons={coupons}
              onRefresh={() => loadDashboardData(staff)}
              onNotify={notify}
            />
          )}

          {activeTab === "expenses" && (
            <ExpensesTab
              expenses={expenses}
              metrics={metrics}
              onRefresh={() => loadDashboardData(staff)}
              onNotify={notify}
            />
          )}

          {activeTab === "staff" && (
            <StaffTab
              staffList={staffList}
              currentStaffId={staff.id}
              onRefresh={() => loadDashboardData(staff)}
              onNotify={notify}
            />
          )}

          {activeTab === "settings" && (
            <SettingsTab
              initialSettings={settings}
              isOwner={staff.role === "owner"}
              onRefresh={() => loadDashboardData(staff)}
              onNotify={notify}
            />
          )}
        </div>
      </div>

      {/* Change Password Modal */}
      {pwModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white border border-[#E7E3DD] w-full max-w-md p-6 sm:p-8 relative">
            <button
              type="button"
              onClick={() => setPwModalOpen(false)}
              className="absolute right-4 top-4 p-1 text-[#6B6B6B] hover:text-[#111111] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-editorial text-2xl text-[#111111] mb-1">
              Update Your Password
            </h3>
            <p className="text-xs text-[#6B6B6B] mb-5">
              Changing your password signs out all other active sessions.
            </p>
            <form onSubmit={handleChangeOwnPassword} className="space-y-4 text-xs">
              <div>
                <label className="block micro-label text-[#6B6B6B] mb-1">
                  Current Password *
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full border border-[#E7E3DD] px-3 py-2.5"
                />
              </div>
              <div>
                <label className="block micro-label text-[#6B6B6B] mb-1">
                  New Password * (min 8 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full border border-[#E7E3DD] px-3 py-2.5"
                />
              </div>
              <button
                type="submit"
                disabled={changingPw}
                className="w-full bg-[#111111] text-white micro-label py-3.5 hover:bg-[#9E121D] transition-colors cursor-pointer"
              >
                {changingPw ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
