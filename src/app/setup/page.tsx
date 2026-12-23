'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Sparkles, Save, ArrowLeft, Loader2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useApp } from '@/context/AppContext';
import type { BrandBook, SiteType } from '@/types';

const SITE_TYPE_OPTIONS: Array<{ value: SiteType; label: string; hint: string }> = [
  {
    value: 'فروشگاهی',
    label: 'فروشگاه اینترنتی',
    hint: 'تمرکز بر صفحات محصول، مقایسه مدل‌ها و انتشار در ترب، باسلام، دیجی‌کالا و دیوار.',
  },
  {
    value: 'محتوایی',
    label: 'وبلاگ و مجله محتوایی',
    hint: 'تمرکز بر مقالات راهنمای خرید، بررسی تخصصی و ساختار درخت موضوعی عمیق.',
  },
  {
    value: 'شرکتی',
    label: 'سایت خدماتی و شرکتی',
    hint: 'تمرکز بر معرفی خدمات، نمونه‌کار، سؤالات متداول و جذب مشتری جدید.',
  },
];

function buildSmartBrandBook(
  businessBrief: string,
  siteType: SiteType,
  projectName: string
): Partial<BrandBook> {
  const cleanBrief = businessBrief.trim();
  const topicSnippet = cleanBrief.length > 0 ? cleanBrief : projectName;

  if (siteType === 'فروشگاهی') {
    return {
      siteDescription: cleanBrief || `فروشگاه تخصصی ${projectName} با مشاوره شفاف پیش از خرید و ارسال سریع به سراسر ایران.`,
      tone: 'صمیمی، مشاوره‌ای، شفاف و بدون اغراق تبلیغاتی',
      audience: `خریداران نهایی و علاقه‌مندان به «${topicSnippet.slice(0, 48)}» که به مقایسه واقعی، قیمت شفاف و گارانتی معتبر اهمیت می‌دهند.`,
      advantages: 'تضمین اصالت کالا، مقایسه ساده مشخصات فنی، مشاوره تخصصی پیش از ثبت سفارش و ارسال سریع.',
      redLines: 'پرهیز از ادعای «ارزان‌ترین در کشور»، تخفیف‌های غیرواقعی یا معرفی مشخصات تأییدنشده.',
    };
  }
  if (siteType === 'محتوایی') {
    return {
      siteDescription: cleanBrief || `رسانه و مجله تخصصی ${projectName} برای بررسی بی‌طرفانه و راهنمای خرید کاربردی.`,
      tone: 'تحلیلی، بی‌طرف، روشن و قابل فهم برای همه مخاطبان',
      audience: `خوانندگانی که پیش از خرید یا تصمیم‌گیری درباره «${topicSnippet.slice(0, 48)}» دنبال پاسخ کوتاه و مقایسه مستند هستند.`,
      advantages: 'پاسخ کوتاه و مستقیم در ابتدای هر مقاله، جداول مقایسه واقعی و جمع‌بندی بی‌طرفانه.',
      redLines: 'عدم طرفداری تبلیغاتی از یک برند خاص یا کپی‌برداری مستقیم از منابع خارجی.',
    };
  }
  return {
    siteDescription: cleanBrief || `مجموعه خدماتی ${projectName} ارائه‌دهنده راهکارهای تخصصی با پشتیبانی مستقیم.`,
    tone: 'حرفه‌ای، قابل اعتماد، ساده و نتیجه‌محور',
    audience: `مدیران کسب‌وکار و صاحبان برندهایی که برای «${topicSnippet.slice(0, 48)}» به شریک اجرایی مطمئن نیاز دارند.`,
    advantages: 'زمان‌بندی شفاف، تحویل مرحله‌به‌مرحله، پشتیبانی واقعی و ارائه مستندات کامل.',
    redLines: 'پرهیز از وعده نتایج تضمینی غیرواقعی یا استفاده از اصطلاحات پیچیده فنی بدون توضیح ساده.',
  };
}

export default function SetupPage() {
  const router = useRouter();
  const { state, updateSiteType, updateBrandBook, notify } = useApp();
  const activeProject = state.projects[state.activeProjectId];
  const currentBrand = state.brandBooks[state.activeProjectId];

  const [form, setForm] = useState<BrandBook>(currentBrand);
  const [aiBrief, setAiBrief] = useState(currentBrand.siteDescription);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    setForm(currentBrand);
    setAiBrief(currentBrand.siteDescription);
  }, [state.activeProjectId, currentBrand]);

  const selectedOption =
    SITE_TYPE_OPTIONS.find((opt) => opt.value === activeProject.siteType) ?? SITE_TYPE_OPTIONS[0];

  const handleAiAutofill = () => {
    if (!aiBrief.trim()) {
      notify('لطفاً ابتدا دو خط درباره کسب‌وکار خود بنویسید.', 'warning');
      return;
    }
    setAiLoading(true);
    window.setTimeout(() => {
      const patch = buildSmartBrandBook(aiBrief, activeProject.siteType, activeProject.name);
      setForm((prev) => ({
        ...prev,
        ...patch,
      }));
      setAiLoading(false);
      notify('فیلدهای کتابچه برند به‌صورت خودکار پر شدند؛ می‌توانید قبل از ذخیره ویرایش کنید.');
    }, 320);
  };

  const handleSave = (e: React.FormEvent, goNext = false) => {
    e.preventDefault();
    updateBrandBook(form);
    if (goNext) {
      router.push('/keywords');
    }
  };

  return (
    <AppShell
      title="نوع سایت و کتابچه برند"
      stepText="گام ۱ و ۲"
      subtitle="انتخاب ساده نوع سایت و تکمیل سریع کتابچه برند با کمک هوش مصنوعی"
      headerAction={
        <Link
          href="/keywords"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[13px] font-medium whitespace-nowrap"
        >
          <span>گام ۳: کلیدواژه‌ها</span>
          <ArrowLeft className="w-4 h-4" />
        </Link>
      }
    >
      {/* Step 1: Clean Dropdown for Site Type */}
      <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-[17px] text-text-primary">گام ۱: نوع سایت پروژه</h2>
            <p className="text-[13px] text-text-secondary mt-0.5">
              پروژه فعال: <strong>{activeProject.name}</strong> ({activeProject.domain})
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center pt-1">
          <label className="md:col-span-5 flex flex-col gap-1.5">
            <span className="text-[12px] font-bold text-text-primary">انتخاب نوع سایت</span>
            <select
              value={activeProject.siteType}
              onChange={(e) => updateSiteType(e.target.value as SiteType)}
              aria-label="انتخاب نوع سایت پروژه"
              className="w-full px-3.5 py-3 rounded-xl border border-border bg-canvas text-[14px] font-medium text-text-primary focus:border-primary focus:outline-none cursor-pointer"
            >
              {SITE_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <div className="md:col-span-7 p-3.5 rounded-xl bg-primary-soft/55 border border-primary/20 text-[13px] text-on-primary-soft leading-relaxed">
            {selectedOption.hint}
          </div>
        </div>
      </section>

      {/* Step 2: AI Autofill + Brand Book Form */}
      <form
        onSubmit={(e) => handleSave(e, false)}
        className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-[17px] text-text-primary">
              گام ۲: ساخت و ویرایش کتابچه برند
            </h2>
            <p className="text-[13px] text-text-secondary mt-0.5">
              اطلاعات این بخش برای پروژه «{activeProject.name}» به‌صورت اختصاصی ذخیره می‌شود.
            </p>
          </div>
        </div>

        {/* AI Brand Book Generator Box */}
        <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-l from-primary-soft/80 via-canvas to-geo-teal-soft/50 border border-primary/25 flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="ai-brand-brief"
              className="font-bold text-[14px] text-text-primary flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-primary shrink-0" />
              <span>درباره کسب‌وکار خود فقط ۲ خط بنویسید:</span>
            </label>
            <p className="text-[12px] text-text-secondary">
              مثلاً: «فروشگاه آنلاین لپ‌تاپ دانشجویی و گیمینگ با گارانتی ۱۸ ماهه و مشاوره رایگان
              پیش از خرید.»
            </p>
          </div>
          <textarea
            id="ai-brand-brief"
            rows={2}
            value={aiBrief}
            onChange={(e) => setAiBrief(e.target.value)}
            placeholder="دو خط کوتاه درباره محصولات یا خدمات، مزیت اصلی و مشتریان خود بنویسید..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-[13px] leading-relaxed text-text-primary focus:border-primary focus:outline-none"
          />
          <div>
            <button
              type="button"
              disabled={aiLoading}
              onClick={handleAiAutofill}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[13px] font-bold shadow-sm transition-colors cursor-pointer disabled:opacity-70"
            >
              {aiLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>
                {aiLoading
                  ? 'در حال تنظیم کتابچه برند...'
                  : 'تکمیل خودکار کتابچه برند با هوش مصنوعی'}
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-bold text-text-primary">نام رسمی برند</span>
            <input
              type="text"
              required
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[14px] text-text-primary focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-bold text-text-primary">لحن و سبک نگارش</span>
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
          <span className="text-[12px] font-bold text-text-primary">معرفی کوتاه کسب‌وکار</span>
          <textarea
            rows={3}
            value={form.siteDescription}
            onChange={(e) => setForm({ ...form, siteDescription: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] leading-relaxed text-text-primary focus:border-primary focus:outline-none"
          />
        </label>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-bold text-text-primary">مخاطبان هدف</span>
            <textarea
              rows={2}
              value={form.audience}
              onChange={(e) => setForm({ ...form, audience: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] leading-relaxed text-text-primary focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-bold text-text-primary">مزایای رقابتی</span>
            <textarea
              rows={2}
              value={form.advantages}
              onChange={(e) => setForm({ ...form, advantages: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] leading-relaxed text-text-primary focus:border-primary focus:outline-none"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-bold text-text-primary">
            خطوط قرمز و نکاتی که نباید نوشته شوند
          </span>
          <textarea
            rows={2}
            value={form.redLines}
            onChange={(e) => setForm({ ...form, redLines: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] leading-relaxed text-text-primary focus:border-primary focus:outline-none"
          />
        </label>

        {/* Bottom Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border">
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-canvas hover:bg-surface-subtle text-[13px] font-bold text-text-primary cursor-pointer"
          >
            <Save className="w-4 h-4 text-geo-teal" />
            <span>ذخیره تغییرات</span>
          </button>
          <button
            type="button"
            onClick={(e) => handleSave(e, true)}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-geo-teal hover:opacity-95 text-on-geo-teal text-[14px] font-bold shadow-sm cursor-pointer"
          >
            <span>ذخیره و ادامه به گام بعد</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
      </form>
    </AppShell>
  );
}
