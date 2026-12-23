'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Store, BookOpenText, Building2, Check, Save, ArrowLeft } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useApp } from '@/context/AppContext';
import type { BrandBook, SiteType } from '@/types';

const SITE_TYPES: Array<{
  type: SiteType;
  title: string;
  desc: string;
  icon: typeof Store;
}> = [
  {
    type: 'فروشگاهی',
    title: 'فروشگاه اینترنتی',
    desc: 'مناسب فروش محصول مانند لپ‌تاپ‌مارکت با تمرکز بر صفحات کالا، ترب، باسلام و دیجی‌کالا.',
    icon: Store,
  },
  {
    type: 'محتوایی',
    title: 'مجله و وبلاگ تخصصی',
    desc: 'مناسب رسانه‌های راهنمای خرید و بررسی فناوری با ساختار خوشه‌ای عمیق.',
    icon: BookOpenText,
  },
  {
    type: 'شرکتی',
    title: 'سایت خدماتی و شرکتی',
    desc: 'مناسب معرفی خدمات، نمونه‌کار، دریافت سرنخ و صفحات پرسش‌وپاسخ.',
    icon: Building2,
  },
];

export default function SetupPage() {
  const { state, updateSiteType, updateBrandBook } = useApp();
  const activeProject = state.projects[state.activeProjectId];
  const currentBrand = state.brandBooks[state.activeProjectId];

  const [form, setForm] = useState<BrandBook>(currentBrand);

  useEffect(() => {
    setForm(currentBrand);
  }, [state.activeProjectId, currentBrand]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateBrandBook(form);
  };

  return (
    <AppShell
      title="نوع سایت و کتابچه برند"
      stepText="گام ۱ و ۲"
      subtitle="تعریف هویت برند برای یکدستی تمام محتواها در گوگل و هوش مصنوعی"
      headerAction={
        <Link
          href="/keywords"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[13px] font-medium whitespace-nowrap"
        >
          <span>ادامه به گام ۳: کلیدواژه‌ها</span>
          <ArrowLeft className="w-4 h-4" />
        </Link>
      }
    >
      {/* Step 1: Site Type */}
      <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-4">
        <div>
          <h2 className="font-bold text-[17px] text-text-primary">گام ۱: نوع سایت پروژه</h2>
          <p className="text-[13px] text-text-secondary mt-0.5">
            پروژه فعال: {activeProject.name} ({activeProject.domain})
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SITE_TYPES.map((item) => {
            const Icon = item.icon;
            const active = activeProject.siteType === item.type;
            return (
              <button
                key={item.type}
                type="button"
                onClick={() => updateSiteType(item.type)}
                className={`text-right p-4 rounded-xl flex flex-col gap-2.5 transition-colors cursor-pointer ${
                  active
                    ? 'border-2 border-primary bg-primary-soft/60'
                    : 'border border-border bg-canvas hover:border-border-strong'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      active ? 'bg-primary text-on-primary' : 'bg-surface text-text-secondary border border-border'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  {active && (
                    <span className="inline-flex items-center gap-1 text-[12px] font-medium text-on-primary-soft">
                      <Check className="w-4 h-4" />
                      انتخاب‌شده
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-[15px] text-text-primary">{item.title}</h3>
                <p className="text-[13px] text-text-secondary leading-relaxed">{item.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 2: Brand Book */}
      <form
        onSubmit={handleSave}
        className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-[17px] text-text-primary">
              گام ۲: ساخت و ویرایش کتابچه برند (Brand Book)
            </h2>
            <p className="text-[13px] text-text-secondary mt-0.5">
              اطلاعات زیر در تمام پیش‌نویس‌های استودیوی تولید محتوا لحاظ می‌شوند.
            </p>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-geo-teal hover:opacity-95 text-on-geo-teal text-[13px] font-medium cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>ذخیره کتابچه برند</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-medium text-text-primary">نام رسمی برند</span>
            <input
              type="text"
              required
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[14px] text-text-primary focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-medium text-text-primary">لحن و سبک نگارش</span>
            <input
              type="text"
              required
              value={form.tone}
              onChange={(e) => setForm({ ...form, tone: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[14px] text-text-primary focus:border-primary focus:outline-none"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-medium text-text-primary">معرفی کوتاه کسب‌وکار</span>
          <textarea
            rows={3}
            value={form.siteDescription}
            onChange={(e) => setForm({ ...form, siteDescription: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] leading-relaxed text-text-primary focus:border-primary focus:outline-none"
          />
        </label>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-medium text-text-primary">مخاطبان هدف</span>
            <textarea
              rows={2}
              value={form.audience}
              onChange={(e) => setForm({ ...form, audience: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] leading-relaxed text-text-primary focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-medium text-text-primary">مزایای رقابتی</span>
            <textarea
              rows={2}
              value={form.advantages}
              onChange={(e) => setForm({ ...form, advantages: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] leading-relaxed text-text-primary focus:border-primary focus:outline-none"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-medium text-text-primary">
            خطوط قرمز و نکاتی که نباید نوشته شوند
          </span>
          <textarea
            rows={2}
            value={form.redLines}
            onChange={(e) => setForm({ ...form, redLines: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] leading-relaxed text-text-primary focus:border-primary focus:outline-none"
          />
        </label>
      </form>
    </AppShell>
  );
}
