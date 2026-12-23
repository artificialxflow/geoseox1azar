'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  UserPlus,
  Check,
  ShieldAlert,
  ArrowRight,
  Users,
  ShoppingBag,
  UserCog,
  AlertCircle,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Modal } from '@/components/shared/Modal';
import { ConfirmDeleteModal } from '@/components/shared/ConfirmDeleteModal';
import { JalaliDatePicker } from '@/components/shared/JalaliDatePicker';
import { useApp } from '@/context/AppContext';
import type {
  AdminCustomer,
  CustomerStatus,
  OrderStatus,
  ServiceOrder,
  SiteType,
  SubscriptionPlan,
  TeamAccessLevel,
  TeamMember,
} from '@/types';
import { formatNumber, formatToman, parseNumericInput, toPersianDigits } from '@/utils/format';
import { formatJalaliDisplay, formatJalaliKey, getTodayJalaliTehran } from '@/utils/jalali';

const PLAN_PRICES: Record<SubscriptionPlan, number> = {
  رایگان: 0,
  پایه: 1900000,
  حرفه‌ای: 4500000,
  آژانس: 11800000,
};

type AdminTab = 'customers' | 'orders' | 'team';

export default function AdminPage() {
  const {
    state,
    hydrated,
    loginDemo,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    updateOrder,
    deleteOrder,
    approveOrder,
    addTeamMember,
    updateTeamMember,
    deleteTeamMember,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('customers');
  const [teamGuardError, setTeamGuardError] = useState<string | null>(null);

  // Customers state
  const [custSearch, setCustSearch] = useState('');
  const [planFilter, setPlanFilter] = useState<'all' | SubscriptionPlan>('all');
  const [custModalOpen, setCustModalOpen] = useState(false);
  const [editingCust, setEditingCust] = useState<AdminCustomer | null>(null);
  const [deletingCust, setDeletingCust] = useState<AdminCustomer | null>(null);
  const [custForm, setCustForm] = useState({
    brand: '',
    domain: '',
    siteType: 'فروشگاهی' as SiteType,
    plan: 'حرفه‌ای' as SubscriptionPlan,
    quotaUsed: '0',
    quotaTotal: '50',
    status: 'فعال' as CustomerStatus,
    renewalDateJalali: formatJalaliKey(getTodayJalaliTehran()),
  });

  // Orders state
  const [orderSearch, setOrderSearch] = useState('');
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<ServiceOrder | null>(null);
  const [deletingOrder, setDeletingOrder] = useState<ServiceOrder | null>(null);
  const [orderForm, setOrderForm] = useState({
    brandName: '',
    serviceName: '',
    basePriceToman: '0',
    status: 'pending' as OrderStatus,
    dueDateJalali: formatJalaliKey(getTodayJalaliTehran()),
    deliveryLabel: '',
  });

  // Team state
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<TeamMember | null>(null);
  const [deletingTeam, setDeletingTeam] = useState<TeamMember | null>(null);
  const [teamForm, setTeamForm] = useState({
    name: '',
    email: '',
    roleSummary: '',
    accessLevel: 'سئو و محتوا' as TeamAccessLevel,
    isActive: true,
  });

  const filteredCustomers = useMemo(() => {
    const q = custSearch.trim().toLowerCase();
    return state.customers.filter((c) => {
      const matchQ = !q || c.brand.toLowerCase().includes(q) || c.domain.toLowerCase().includes(q);
      const matchPlan = planFilter === 'all' || c.plan === planFilter;
      return matchQ && matchPlan;
    });
  }, [state.customers, custSearch, planFilter]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return state.orders.filter(
      (o) =>
        !q ||
        o.brandName.toLowerCase().includes(q) ||
        o.code.toLowerCase().includes(q) ||
        o.serviceName.toLowerCase().includes(q)
    );
  }, [state.orders, orderSearch]);

  const monthlyRevenue = useMemo(
    () => state.customers.reduce((sum, c) => sum + c.monthlyPriceToman, 0),
    [state.customers]
  );

  const activeAdminsCount = useMemo(
    () => state.team.filter((t) => t.accessLevel === 'مدیر کل' && t.isActive).length,
    [state.team]
  );

  // Access Guard for /admin (UAT A-06)
  const isAdmin = state.authUser?.role === 'ADMIN';

  if (!hydrated) {
    return (
      <AppShell
        title="پنل مدیریت مرکزی"
        subtitle="در حال بررسی سطح دسترسی..."
      >
        <div className="max-w-xl mx-auto w-full my-10 bg-surface border border-border rounded-3xl p-8 card-elevated animate-pulse flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-surface-subtle" />
          <div className="h-5 w-48 rounded-lg bg-surface-subtle" />
          <div className="h-4 w-64 rounded-lg bg-surface-subtle" />
        </div>
      </AppShell>
    );
  }

  if (!isAdmin) {
    return (
      <AppShell
        title="پنل مدیریت مرکزی"
        subtitle="دسترسی محدود به مدیر کل سیستم"
      >
        <section className="max-w-xl mx-auto w-full my-8 bg-surface border border-border rounded-3xl p-6 sm:p-8 card-elevated-lg flex flex-col items-center text-center gap-4">
          <span className="w-14 h-14 rounded-2xl bg-error-soft text-error flex items-center justify-center">
            <ShieldAlert className="w-7 h-7" />
          </span>
          <div className="flex flex-col gap-1.5">
            <h2 className="font-bold text-[20px] text-text-primary">
              دسترسی به پنل مدیریت مجاز نیست
            </h2>
            <p className="text-[14px] text-text-secondary leading-relaxed">
              {state.authUser
                ? `شما با حساب «${state.authUser.fullName}» (نقش کاربر عادی) وارد شده‌اید. فقط حساب دارای نقش مدیر کل مجاز به مشاهده و مدیریت این بخش است.`
                : 'برای ورود به پنل مدیریت مشتریان، سفارش‌ها و سطوح دسترسی، ابتدا باید با حساب مدیر کل وارد شوید.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 w-full">
            <button
              type="button"
              onClick={loginDemo}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[13px] font-bold shadow-sm transition-colors cursor-pointer"
            >
              <span>ورود دمو به‌عنوان مدیر کل</span>
            </button>
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl border border-border bg-canvas hover:bg-surface-subtle text-[13px] font-medium text-text-primary transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
              <span>بازگشت به داشبورد</span>
            </Link>
          </div>
        </section>
      </AppShell>
    );
  }

  // Customer handlers
  const openAddCustomer = () => {
    setEditingCust(null);
    setCustForm({
      brand: '',
      domain: '',
      siteType: 'فروشگاهی',
      plan: 'پایه',
      quotaUsed: '0',
      quotaTotal: '20',
      status: 'فعال',
      renewalDateJalali: formatJalaliKey(getTodayJalaliTehran()),
    });
    setCustModalOpen(true);
  };

  const openEditCustomer = (c: AdminCustomer) => {
    setEditingCust(c);
    setCustForm({
      brand: c.brand,
      domain: c.domain,
      siteType: c.siteType,
      plan: c.plan,
      quotaUsed: String(c.quotaUsed),
      quotaTotal: String(c.quotaTotal),
      status: c.status,
      renewalDateJalali: c.renewalDateJalali,
    });
    setCustModalOpen(true);
  };

  const handleSaveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custForm.brand.trim() || !custForm.domain.trim()) return;
    const payload = {
      brand: custForm.brand.trim(),
      domain: custForm.domain.trim(),
      siteType: custForm.siteType,
      plan: custForm.plan,
      monthlyPriceToman: PLAN_PRICES[custForm.plan],
      quotaUsed: Math.max(0, Math.round(parseNumericInput(custForm.quotaUsed))),
      quotaTotal: Math.max(1, Math.round(parseNumericInput(custForm.quotaTotal))),
      status: custForm.status,
      renewalDateJalali: custForm.renewalDateJalali,
    };
    if (editingCust) {
      updateCustomer(editingCust.id, payload);
    } else {
      addCustomer(payload);
    }
    setCustModalOpen(false);
  };

  // Order handlers
  const openEditOrder = (ord: ServiceOrder) => {
    setEditingOrder(ord);
    setOrderForm({
      brandName: ord.brandName,
      serviceName: ord.serviceName,
      basePriceToman: String(ord.basePriceToman),
      status: ord.status,
      dueDateJalali: ord.dueDateJalali,
      deliveryLabel: ord.deliveryLabel,
    });
    setOrderModalOpen(true);
  };

  const handleSaveOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    updateOrder(editingOrder.id, {
      brandName: orderForm.brandName.trim(),
      serviceName: orderForm.serviceName.trim(),
      basePriceToman: Math.max(0, Math.round(parseNumericInput(orderForm.basePriceToman))),
      status: orderForm.status,
      dueDateJalali: orderForm.dueDateJalali,
      deliveryLabel:
        orderForm.deliveryLabel.trim() ||
        (orderForm.status === 'completed'
          ? 'تحویل و تسویه کامل'
          : orderForm.status === 'approved'
            ? 'تأیید‌شده — در حال اجرا'
            : orderForm.status === 'cancelled'
              ? 'لغوشده'
              : 'در انتظار بررسی اولیه'),
    });
    setOrderModalOpen(false);
  };

  // Team handlers
  const openAddTeam = () => {
    setTeamGuardError(null);
    setEditingTeam(null);
    setTeamForm({
      name: '',
      email: '',
      roleSummary: '',
      accessLevel: 'سئو و محتوا',
      isActive: true,
    });
    setTeamModalOpen(true);
  };

  const openEditTeam = (tm: TeamMember) => {
    setTeamGuardError(null);
    setEditingTeam(tm);
    setTeamForm({
      name: tm.name,
      email: tm.email,
      roleSummary: tm.roleSummary,
      accessLevel: tm.accessLevel,
      isActive: tm.isActive,
    });
    setTeamModalOpen(true);
  };

  const handleSaveTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamForm.name.trim()) return;
    const payload = {
      name: teamForm.name.trim(),
      email: teamForm.email.trim() || 'team@geoseox.ir',
      roleSummary: teamForm.roleSummary.trim() || 'همکار تیم جئوسئوایکس',
      accessLevel: teamForm.accessLevel,
      isActive: teamForm.isActive,
    };
    if (editingTeam) {
      const res = updateTeamMember(editingTeam.id, payload);
      if (!res.ok) {
        setTeamGuardError(res.error ?? 'امکان تغییر نقش آخرین مدیر کل فعال وجود ندارد.');
        return;
      }
    } else {
      addTeamMember(payload);
    }
    setTeamGuardError(null);
    setTeamModalOpen(false);
  };

  const handleConfirmDeleteTeam = () => {
    if (!deletingTeam) return;
    const res = deleteTeamMember(deletingTeam.id);
    if (!res.ok) {
      setTeamGuardError(res.error ?? 'حداقل یک مدیر کل فعال باید در سیستم باقی بماند.');
    } else {
      setTeamGuardError(null);
    }
  };

  const orderStatusLabel = (s: OrderStatus) => {
    if (s === 'approved') return 'تأیید‌شده';
    if (s === 'completed') return 'تکمیل‌شده';
    if (s === 'cancelled') return 'لغوشده';
    return 'در انتظار بررسی';
  };

  const tabs: Array<{ id: AdminTab; label: string; count: number; icon: typeof Users }> = [
    { id: 'customers', label: 'مشتریان و اشتراک‌ها', count: state.customers.length, icon: Users },
    { id: 'orders', label: 'سفارش‌ها و پرداخت‌ها', count: state.orders.length, icon: ShoppingBag },
    { id: 'team', label: 'همکاران و سطوح دسترسی', count: state.team.length, icon: UserCog },
  ];

  return (
    <AppShell
      title="پنل مدیریت مرکزی"
      subtitle="مدیریت متمرکز مشتریان، سفارش‌ها و سطوح دسترسی تیم"
    >
      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface border border-border rounded-2xl p-4 card-elevated flex flex-col gap-1">
          <span className="text-[12px] text-text-secondary">مشتریان ثبت‌شده</span>
          <span className="font-bold text-[24px] text-text-primary tabular-nums">
            {formatNumber(state.customers.length)}
          </span>
        </div>
        <div className="bg-surface border border-border rounded-2xl p-4 card-elevated flex flex-col gap-1">
          <span className="text-[12px] text-text-secondary">درآمد اشتراک ماهانه</span>
          <span className="font-bold text-[19px] leading-8 text-on-geo-teal-soft tabular-nums">
            {formatToman(monthlyRevenue)}
          </span>
        </div>
        <div className="bg-surface border border-border rounded-2xl p-4 card-elevated flex flex-col gap-1">
          <span className="text-[12px] text-text-secondary">سفارش‌های خدمات اختصاصی</span>
          <span className="font-bold text-[24px] text-primary tabular-nums">
            {formatNumber(state.orders.length)}
          </span>
        </div>
        <div className="bg-surface border border-border rounded-2xl p-4 card-elevated flex flex-col gap-1">
          <span className="text-[12px] text-text-secondary">مدیران کل فعال</span>
          <span className="font-bold text-[24px] text-violet tabular-nums">
            {formatNumber(activeAdminsCount)}
          </span>
          <span className="text-[11px] text-text-muted">محافظت از حذف آخرین مدیر</span>
        </div>
      </section>

      {/* Tabbed Admin Workspace */}
      <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-5">
        <div
          className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-canvas border border-border"
          role="tablist"
          aria-label="بخش‌های پنل مدیریت"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveTab(tab.id);
                  setTeamGuardError(null);
                }}
                className={`flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-[13px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
                <span
                  className={`text-[11px] tabular-nums ${
                    active ? 'text-white/90' : 'text-text-muted'
                  }`}
                >
                  ({formatNumber(tab.count)})
                </span>
              </button>
            );
          })}
        </div>

        {/* Inline Team Guard Banner */}
        {teamGuardError && activeTab === 'team' && (
          <div className="p-3.5 rounded-xl bg-error-soft border border-error/25 text-error text-[13px] font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{teamGuardError}</span>
          </div>
        )}

        {/* TAB 1: Customers */}
        {activeTab === 'customers' && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 flex-1">
                <div className="relative flex-1 sm:flex-initial sm:w-64">
                  <Search className="w-4 h-4 text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={custSearch}
                    onChange={(e) => setCustSearch(e.target.value)}
                    placeholder="جست‌وجوی برند یا دامنه..."
                    className="w-full pr-9 pl-3 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
                  />
                </div>
                <select
                  value={planFilter}
                  onChange={(e) => setPlanFilter(e.target.value as 'all' | SubscriptionPlan)}
                  aria-label="فیلتر پلن"
                  className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
                >
                  <option value="all">همه پلن‌ها</option>
                  <option value="رایگان">رایگان</option>
                  <option value="پایه">پایه</option>
                  <option value="حرفه‌ای">حرفه‌ای</option>
                  <option value="آژانس">آژانس</option>
                </select>
              </div>
              <button
                type="button"
                onClick={openAddCustomer}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[12px] font-bold cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن مشتری</span>
              </button>
            </div>

            {filteredCustomers.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border-strong bg-canvas p-8 text-center text-[13px] text-text-secondary">
                مشتری‌ای با فیلتر انتخاب‌شده یافت نشد.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-right border-collapse min-w-[760px]">
                  <thead className="bg-canvas border-b border-border text-[12px] text-text-secondary">
                    <tr>
                      <th className="px-4 py-3 font-bold">برند و دامنه</th>
                      <th className="px-4 py-3 font-bold">پلن / مبلغ ماهانه</th>
                      <th className="px-4 py-3 font-bold">مصرف</th>
                      <th className="px-4 py-3 font-bold">وضعیت</th>
                      <th className="px-4 py-3 font-bold">تاریخ تمدید (شمسی)</th>
                      <th className="px-4 py-3 font-bold text-left">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-surface text-[13px]">
                    {filteredCustomers.map((c) => (
                      <tr key={c.id} className="hover:bg-canvas/60">
                        <td className="px-4 py-3">
                          <p className="font-bold text-text-primary">{c.brand}</p>
                          <p className="text-[11px] text-text-muted" dir="ltr">
                            {c.domain} · {c.siteType}
                          </p>
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          <p className="font-medium text-text-primary">{c.plan}</p>
                          <p className="text-[11px] text-text-muted">
                            {formatToman(c.monthlyPriceToman)}
                          </p>
                        </td>
                        <td className="px-4 py-3 tabular-nums text-text-primary">
                          {toPersianDigits(c.quotaUsed)} از {toPersianDigits(c.quotaTotal)}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={
                              c.status === 'فعال'
                                ? 'text-on-geo-teal-soft font-bold'
                                : c.status === 'معلق'
                                  ? 'text-error font-bold'
                                  : 'text-on-warning-soft font-bold'
                            }
                          >
                            {c.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 tabular-nums text-text-secondary">
                          {formatJalaliDisplay(c.renewalDateJalali)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditCustomer(c)}
                              title={`ویرایش ${c.brand}`}
                              aria-label={`ویرایش ${c.brand}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-canvas text-[12px] font-medium text-text-primary hover:border-primary hover:text-primary cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>ویرایش</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingCust(c)}
                              title={`حذف ${c.brand}`}
                              aria-label={`حذف ${c.brand}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-canvas text-[12px] font-medium text-error hover:bg-error-soft cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>حذف</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Orders */}
        {activeTab === 'orders' && (
          <div className="flex flex-col gap-4">
            <div className="relative sm:w-72">
              <Search className="w-4 h-4 text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="جست‌وجوی کد سفارش یا برند..."
                className="w-full pr-9 pl-3 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
              />
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border-strong bg-canvas p-8 text-center text-[13px] text-text-secondary">
                سفارشی با این جست‌وجو یافت نشد.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {filteredOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-4 rounded-xl bg-canvas border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-[14px] text-text-primary">
                        <span className="text-primary ml-2 tabular-nums" dir="ltr">
                          {ord.code}
                        </span>
                        {ord.serviceName}
                      </p>
                      <p className="text-[12px] text-text-secondary mt-1 tabular-nums">
                        {ord.brandName} · مبلغ پایه: {formatToman(ord.basePriceToman)} · تحویل:{' '}
                        {formatJalaliDisplay(ord.dueDateJalali)} ·{' '}
                        <span className="font-bold text-text-primary">
                          {orderStatusLabel(ord.status)}
                        </span>
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {ord.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => approveOrder(ord.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-geo-teal text-on-geo-teal text-[12px] font-bold cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>تأیید سفارش</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditOrder(ord)}
                        title={`ویرایش سفارش ${ord.code}`}
                        aria-label={`ویرایش سفارش ${ord.code}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-surface text-[12px] font-medium text-text-primary hover:border-primary hover:text-primary cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>ویرایش</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingOrder(ord)}
                        title={`حذف سفارش ${ord.code}`}
                        aria-label={`حذف سفارش ${ord.code}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-surface text-[12px] font-medium text-error hover:bg-error-soft cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>حذف</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Team */}
        {activeTab === 'team' && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[13px] text-text-secondary">
                برای امنیت سیستم، امکان حذف یا تنزل نقش آخرین مدیر کل فعال مسدود شده است.
              </p>
              <button
                type="button"
                onClick={openAddTeam}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[12px] font-bold cursor-pointer whitespace-nowrap"
              >
                <UserPlus className="w-4 h-4" />
                <span>افزودن همکار</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {state.team.map((tm) => {
                const isLastActiveAdmin =
                  tm.accessLevel === 'مدیر کل' && tm.isActive && activeAdminsCount <= 1;
                return (
                  <div
                    key={tm.id}
                    className="p-4 rounded-xl bg-canvas border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-[13px] shrink-0 ${
                          tm.accessLevel === 'مدیر کل'
                            ? 'bg-violet-soft text-on-violet-soft'
                            : 'bg-primary-soft text-on-primary-soft'
                        }`}
                      >
                        {tm.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="font-bold text-[14px] text-text-primary truncate">{tm.name}</p>
                        <p className="text-[12px] text-text-secondary truncate">
                          {tm.accessLevel} · {tm.isActive ? 'فعال' : 'غیرفعال'}
                          {isLastActiveAdmin ? ' · تنها مدیر کل فعال' : ''}
                        </p>
                        <p className="text-[11px] text-text-muted truncate" dir="ltr">
                          {tm.email}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditTeam(tm)}
                        title={`ویرایش ${tm.name}`}
                        aria-label={`ویرایش ${tm.name}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-surface text-[12px] font-medium text-text-primary hover:border-primary hover:text-primary cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>ویرایش</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingTeam(tm)}
                        title={
                          isLastActiveAdmin
                            ? 'حداقل یک مدیر کل فعال باید در سیستم باقی بماند'
                            : `حذف ${tm.name}`
                        }
                        aria-label={`حذف ${tm.name}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-surface text-[12px] font-medium text-error hover:bg-error-soft cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>حذف</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Customer Modal */}
      <Modal
        open={custModalOpen}
        onClose={() => setCustModalOpen(false)}
        title={editingCust ? 'ویرایش مشتری' : 'افزودن مشتری جدید'}
      >
        <form onSubmit={handleSaveCustomer} className="flex flex-col gap-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">نام برند</span>
              <input
                type="text"
                required
                value={custForm.brand}
                onChange={(e) => setCustForm({ ...custForm, brand: e.target.value })}
                className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">دامنه</span>
              <input
                type="text"
                required
                dir="ltr"
                value={custForm.domain}
                onChange={(e) => setCustForm({ ...custForm, domain: e.target.value })}
                className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">پلن</span>
              <select
                value={custForm.plan}
                onChange={(e) =>
                  setCustForm({ ...custForm, plan: e.target.value as SubscriptionPlan })
                }
                className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary"
              >
                <option value="رایگان">رایگان</option>
                <option value="پایه">پایه</option>
                <option value="حرفه‌ای">حرفه‌ای</option>
                <option value="آژانس">آژانس</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">وضعیت</span>
              <select
                value={custForm.status}
                onChange={(e) =>
                  setCustForm({ ...custForm, status: e.target.value as CustomerStatus })
                }
                className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary"
              >
                <option value="فعال">فعال</option>
                <option value="آزمایشی">آزمایشی</option>
                <option value="نزدیک به تمدید">نزدیک به تمدید</option>
                <option value="معلق">معلق</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">مصرف‌شده</span>
              <input
                type="number"
                min={0}
                value={custForm.quotaUsed}
                onChange={(e) => setCustForm({ ...custForm, quotaUsed: e.target.value })}
                className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px] tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">سقف ماهانه</span>
              <input
                type="number"
                min={1}
                value={custForm.quotaTotal}
                onChange={(e) => setCustForm({ ...custForm, quotaTotal: e.target.value })}
                className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px] tabular-nums"
              />
            </label>
          </div>
          <JalaliDatePicker
            label="تاریخ تمدید (شمسی)"
            value={custForm.renewalDateJalali}
            onChange={(v) => setCustForm({ ...custForm, renewalDateJalali: v })}
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <button
              type="button"
              onClick={() => setCustModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-secondary cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-primary text-on-primary text-[13px] font-medium cursor-pointer"
            >
              ذخیره
            </button>
          </div>
        </form>
      </Modal>

      {/* Order Edit Modal */}
      <Modal
        open={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
        title="ویرایش سفارش"
      >
        <form onSubmit={handleSaveOrder} className="flex flex-col gap-3.5">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-text-primary">نام برند</span>
            <input
              type="text"
              required
              value={orderForm.brandName}
              onChange={(e) => setOrderForm({ ...orderForm, brandName: e.target.value })}
              className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px]"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-text-primary">عنوان خدمت</span>
            <input
              type="text"
              required
              value={orderForm.serviceName}
              onChange={(e) => setOrderForm({ ...orderForm, serviceName: e.target.value })}
              className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px]"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">مبلغ پایه (تومان)</span>
              <input
                type="number"
                min={0}
                step={100000}
                value={orderForm.basePriceToman}
                onChange={(e) =>
                  setOrderForm({ ...orderForm, basePriceToman: e.target.value })
                }
                className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px] tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">وضعیت</span>
              <select
                value={orderForm.status}
                onChange={(e) =>
                  setOrderForm({ ...orderForm, status: e.target.value as OrderStatus })
                }
                className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px]"
              >
                <option value="pending">در انتظار بررسی</option>
                <option value="approved">تأیید‌شده</option>
                <option value="completed">تکمیل‌شده</option>
                <option value="cancelled">لغوشده</option>
              </select>
            </label>
          </div>
          <JalaliDatePicker
            label="تاریخ تحویل (شمسی)"
            value={orderForm.dueDateJalali}
            onChange={(v) => setOrderForm({ ...orderForm, dueDateJalali: v })}
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <button
              type="button"
              onClick={() => setOrderModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-secondary cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-primary text-on-primary text-[13px] font-medium cursor-pointer"
            >
              ذخیره تغییرات
            </button>
          </div>
        </form>
      </Modal>

      {/* Team Modal */}
      <Modal
        open={teamModalOpen}
        onClose={() => {
          setTeamModalOpen(false);
          setTeamGuardError(null);
        }}
        title={editingTeam ? 'ویرایش همکار' : 'افزودن همکار جدید'}
      >
        <form onSubmit={handleSaveTeam} className="flex flex-col gap-3.5">
          {teamGuardError && (
            <div className="p-3 rounded-xl bg-error-soft border border-error/25 text-error text-[12px] font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{teamGuardError}</span>
            </div>
          )}
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-text-primary">نام و نام خانوادگی</span>
            <input
              type="text"
              required
              autoFocus
              value={teamForm.name}
              onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })}
              className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px]"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-text-primary">ایمیل کاری</span>
            <input
              type="email"
              dir="ltr"
              value={teamForm.email}
              onChange={(e) => setTeamForm({ ...teamForm, email: e.target.value })}
              className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px]"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-text-primary">شرح مسئولیت</span>
            <input
              type="text"
              value={teamForm.roleSummary}
              onChange={(e) => setTeamForm({ ...teamForm, roleSummary: e.target.value })}
              className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px]"
            />
          </label>
          <div className="flex items-center justify-between gap-3">
            <label className="flex-1 flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">سطح دسترسی</span>
              <select
                value={teamForm.accessLevel}
                onChange={(e) => {
                  setTeamGuardError(null);
                  setTeamForm({ ...teamForm, accessLevel: e.target.value as TeamAccessLevel });
                }}
                className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px]"
              >
                <option value="مدیر کل">مدیر کل</option>
                <option value="سئو و محتوا">سئو و محتوا</option>
                <option value="فنی و اتصال">فنی و اتصال</option>
                <option value="پشتیبانی">پشتیبانی</option>
              </select>
            </label>
            <label className="inline-flex items-center gap-2 pt-5 text-[13px] cursor-pointer">
              <input
                type="checkbox"
                checked={teamForm.isActive}
                onChange={(e) => {
                  setTeamGuardError(null);
                  setTeamForm({ ...teamForm, isActive: e.target.checked });
                }}
                className="w-4 h-4 accent-geo-teal"
              />
              <span>فعال</span>
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <button
              type="button"
              onClick={() => {
                setTeamModalOpen(false);
                setTeamGuardError(null);
              }}
              className="px-4 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-secondary cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-primary text-on-primary text-[13px] font-medium cursor-pointer"
            >
              ذخیره
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDeleteModal
        open={Boolean(deletingCust)}
        onClose={() => setDeletingCust(null)}
        onConfirm={() => deletingCust && deleteCustomer(deletingCust.id)}
        title="تأیید حذف مشتری"
        itemLabel={deletingCust?.brand ?? ''}
      />
      <ConfirmDeleteModal
        open={Boolean(deletingOrder)}
        onClose={() => setDeletingOrder(null)}
        onConfirm={() => deletingOrder && deleteOrder(deletingOrder.id)}
        title="تأیید حذف سفارش"
        itemLabel={deletingOrder?.code ?? ''}
      />
      <ConfirmDeleteModal
        open={Boolean(deletingTeam)}
        onClose={() => setDeletingTeam(null)}
        onConfirm={handleConfirmDeleteTeam}
        title="تأیید حذف همکار"
        itemLabel={deletingTeam?.name ?? ''}
      />
    </AppShell>
  );
}
