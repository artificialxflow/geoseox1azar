'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Globe,
  Building2,
  Cpu,
  Clapperboard,
  Palette,
  Webhook,
  ClipboardList,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { ServiceQuoteModal } from '@/components/shared/ServiceQuoteModal';
import { SERVICE_CATALOG } from '@/data/catalog';
import { useApp } from '@/context/AppContext';
import { formatToman } from '@/utils/format';

const ICON_MAP = {
  globe: Globe,
  crm: Building2,
  automation: Cpu,
  design: Palette,
  video: Clapperboard,
  api: Webhook,
};

export default function ServicesPage() {
  const { state } = useApp();
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [initialServiceId, setInitialServiceId] = useState<string>(SERVICE_CATALOG[0].id);

  const recentQuotes = state.orders.filter((o) => o.orderKind !== 'plan').slice(0, 4);

  const openQuoteFor = (serviceId: string) => {
    setInitialServiceId(serviceId);
    setQuoteOpen(true);
  };

  return (
    <AppShell
      title="خدمات اختصاصی و استعلام قیمت"
      subtitle="سفارش طراحی سایت، CRM/ERP، اتوماسیون، گرافیک، ویدیوی AI و اتصال اختصاصی با مظنه شفاف"
      headerAction={
        <button
          type="button"
          onClick={() => openQuoteFor(SERVICE_CATALOG[0].id)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[12px] font-bold cursor-pointer whitespace-nowrap"
        >
          <ClipboardList className="w-4 h-4" />
          <span>دریافت مظنه و ثبت سفارش</span>
        </button>
      }
    >
      {/* Short Explanation Banner */}
      <section className="rounded-2xl border border-primary/20 bg-primary-soft/45 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="font-bold text-[15px] text-text-primary">
            فرآیند شفاف استعلام قیمت پروژه‌های اختصاصی
          </h2>
          <p className="text-[13px] text-text-secondary leading-relaxed">
            خدمات اختصاصی به‌صورت پروژه‌ای قیمت‌گذاری می‌شوند؛ کافی است نیازها و زمان‌بندی خود را در ویزارد ۳ مرحله‌ای ثبت کنید تا مظنه دقیق ارائه شود.
          </p>
        </div>
        <Link
          href="/cart"
          className="inline-flex items-center gap-1.5 text-[12px] font-bold text-primary hover:underline whitespace-nowrap shrink-0"
        >
          <span>خرید پلن اشتراک آماده</span>
          <ArrowLeft className="w-3.5 h-3.5" />
        </Link>
      </section>

      {/* Services Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {SERVICE_CATALOG.map((svc) => {
          const Icon = ICON_MAP[svc.iconKey];
          return (
            <article
              key={svc.id}
              className="bg-surface border border-border rounded-2xl p-5 card-elevated flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="w-11 h-11 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-medium text-text-muted">{svc.timeline}</span>
                </div>
                <h3 className="font-bold text-[16px] text-text-primary leading-snug">
                  {svc.name}
                </h3>
                <p className="text-[13px] text-text-secondary leading-relaxed">
                  {svc.shortDesc}
                </p>
                <ul className="flex flex-col gap-1.5 pt-1 text-[12px] text-text-primary">
                  {svc.requirements.slice(0, 3).map((req) => (
                    <li key={req} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-geo-teal shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-border flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="text-text-secondary">بازه تخمینی:</span>
                  <span className="font-bold text-primary tabular-nums text-left">
                    {formatToman(svc.basePriceToman)} تا {formatToman(svc.maxPriceToman)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => openQuoteFor(svc.id)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[13px] font-bold transition-colors cursor-pointer"
                >
                  <ClipboardList className="w-4 h-4" />
                  <span>دریافت مظنه و ثبت سفارش</span>
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {/* Recent Quote Requests Summary */}
      {recentQuotes.length > 0 && (
        <section className="bg-surface border border-border rounded-2xl p-5 card-elevated flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-border">
            <h2 className="font-bold text-[15px] text-text-primary">
              آخرین درخواست‌های استعلام قیمت ثبت‌شده
            </h2>
            <Link href="/admin" className="text-[12px] font-bold text-primary hover:underline">
              مدیریت و قیمت‌گذاری در ادمین
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recentQuotes.map((ord) => (
              <div
                key={ord.id}
                className="p-3.5 rounded-xl bg-canvas border border-border flex flex-col gap-1"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-text-muted">
                  <span className="tabular-nums font-bold text-text-primary">{ord.code}</span>
                  <span>{ord.deliveryLabel}</span>
                </div>
                <p className="font-bold text-[13px] text-text-primary truncate">
                  {ord.serviceName}
                </p>
                <p className="text-[12px] text-text-secondary tabular-nums">
                  {ord.brandName} ·{' '}
                  {ord.proposedPriceToman
                    ? `قیمت پیشنهادی: ${formatToman(ord.proposedPriceToman)}`
                    : `بازه: ${formatToman(ord.budgetMinToman)} تا ${formatToman(ord.budgetMaxToman)}`}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <ServiceQuoteModal
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        initialServiceId={initialServiceId}
      />
    </AppShell>
  );
}
