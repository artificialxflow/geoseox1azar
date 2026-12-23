'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Globe,
  Building2,
  Cpu,
  Clapperboard,
  Palette,
  Webhook,
  CheckCircle2,
  Upload,
  ArrowLeft,
  ShoppingCart,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { JalaliDatePicker } from '@/components/shared/JalaliDatePicker';
import { useApp } from '@/context/AppContext';
import { SERVICE_CATALOG, type ServiceCatalogItem } from '@/data/catalog';
import type { ServiceOrder } from '@/types';
import { formatToman, parseNumericInput } from '@/utils/format';
import { formatJalaliDisplay, formatJalaliKey, getTodayJalaliTehran } from '@/utils/jalali';

const ICON_MAP = {
  globe: Globe,
  crm: Building2,
  automation: Cpu,
  design: Palette,
  video: Clapperboard,
  api: Webhook,
};

const TIMELINES = ['فوری (۲ هفته)', 'استاندارد (۴ هفته)', 'منعطف (۶ تا ۸ هفته)'];

export default function ServicesPage() {
  const router = useRouter();
  const { addOrder, addCartService } = useApp();
  const [selected, setSelected] = useState<ServiceCatalogItem>(SERVICE_CATALOG[0]);
  const [timeline, setTimeline] = useState(SERVICE_CATALOG[0].timeline);
  const [dueDateJalali, setDueDateJalali] = useState(() =>
    formatJalaliKey(getTodayJalaliTehran())
  );
  const [budgetMin, setBudgetMin] = useState(String(SERVICE_CATALOG[0].basePriceToman));
  const [budgetMax, setBudgetMax] = useState(
    String(Math.round(SERVICE_CATALOG[0].basePriceToman * 1.4))
  );
  const [brandName, setBrandName] = useState('فروشگاه لپ‌تاپ‌مارکت');
  const [siteUrl, setSiteUrl] = useState('https://laptopmarket.ir');
  const [phone, setPhone] = useState('09123456789');
  const [email, setEmail] = useState('ali@laptopmarket.ir');
  const [notes, setNotes] = useState(
    'بازطراحی صفحه اصلی فروشگاه و اتصال مستقیم به ووکامرس، ترب و اینستاگرام.'
  );
  const [fileName, setFileName] = useState('');
  const [createdOrder, setCreatedOrder] = useState<ServiceOrder | null>(null);

  const handleAddToCart = () => {
    addCartService({
      id: selected.id,
      name: selected.name,
      description: selected.shortDesc,
      priceToman: selected.basePriceToman,
      timeline,
      notes: notes.trim() || undefined,
    });
    router.push('/cart');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const minToman = Math.max(0, Math.round(parseNumericInput(budgetMin)));
    const maxToman = Math.max(minToman, Math.round(parseNumericInput(budgetMax)));
    const order = addOrder({
      serviceName: selected.name,
      orderKind: 'service',
      basePriceToman: selected.basePriceToman,
      budgetMinToman: minToman,
      budgetMaxToman: maxToman,
      timeline,
      dueDateJalali,
      brandName: brandName.trim(),
      siteUrl: siteUrl.trim(),
      phone: phone.trim(),
      email: email.trim(),
      notes: notes.trim(),
      fileName: fileName || undefined,
    });
    setCreatedOrder(order);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AppShell
      title="خدمات اختصاصی و ثبت سفارش"
      subtitle="طراحی سایت، CRM/ERP، اتوماسیون، گرافیک، ویدیو و انیمیشن هوش مصنوعی"
      headerAction={
        <Link
          href="/cart"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[12px] font-bold whitespace-nowrap"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>مشاهده سبد خرید</span>
        </Link>
      }
    >
      {createdOrder && (
        <div className="p-4 sm:p-5 rounded-2xl bg-geo-teal-soft border border-geo-teal/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-on-geo-teal-soft shrink-0 mt-0.5" />
            <div>
              <h2 className="font-bold text-[15px] text-on-geo-teal-soft">
                سفارش شما با کد {createdOrder.code} ثبت شد!
              </h2>
              <p className="text-[13px] text-text-primary mt-0.5">
                این سفارش بلافاصله به بخش سفارش‌های پنل مدیریت اضافه شد.
              </p>
            </div>
          </div>
          <Link
            href="/admin"
            className="px-4 py-2 rounded-xl bg-primary text-on-primary text-[12px] font-medium whitespace-nowrap text-center"
          >
            مشاهده در پنل ادمین
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-7 flex flex-col gap-5 min-w-0">
          <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-4">
            <h2 className="font-bold text-[16px] text-text-primary">۱. انتخاب خدمت مورد نظر</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SERVICE_CATALOG.map((svc) => {
                const Icon = ICON_MAP[svc.iconKey];
                const active = selected.id === svc.id;
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => {
                      setSelected(svc);
                      setTimeline(svc.timeline);
                      setBudgetMin(String(svc.basePriceToman));
                      setBudgetMax(String(Math.round(svc.basePriceToman * 1.4)));
                    }}
                    className={`text-right p-4 rounded-xl flex flex-col gap-2 transition-colors cursor-pointer ${
                      active
                        ? 'border-2 border-primary bg-primary-soft/60'
                        : 'border border-border bg-canvas hover:border-border-strong'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${active ? 'text-primary' : 'text-text-secondary'}`} />
                    <span className="font-bold text-[14px] text-text-primary">{svc.name}</span>
                    <span className="text-[12px] text-text-secondary leading-relaxed">
                      {svc.shortDesc}
                    </span>
                    <span className="text-[12px] font-bold text-primary tabular-nums pt-1">
                      شروع از {formatToman(svc.basePriceToman)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-4">
            <h2 className="font-bold text-[16px] text-text-primary">۲. زمان‌بندی و بودجه (تومان)</h2>
            <div className="flex flex-wrap gap-2">
              {TIMELINES.map((tl) => (
                <button
                  key={tl}
                  type="button"
                  onClick={() => setTimeline(tl)}
                  className={`px-3.5 py-2 rounded-xl text-[12px] font-medium cursor-pointer ${
                    timeline === tl
                      ? 'border-2 border-primary bg-primary-soft text-on-primary-soft'
                      : 'border border-border bg-canvas text-text-secondary'
                  }`}
                >
                  {tl}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <JalaliDatePicker
                label="تاریخ تحویل مدنظر (شمسی)"
                value={dueDateJalali}
                onChange={setDueDateJalali}
              />
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-medium text-text-primary">حداقل بودجه (تومان)</span>
                <input
                  type="number"
                  min={0}
                  step={1000000}
                  value={budgetMin}
                  onChange={(e) => setBudgetMin(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] tabular-nums text-text-primary focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-medium text-text-primary">حداکثر بودجه (تومان)</span>
                <input
                  type="number"
                  min={0}
                  step={1000000}
                  value={budgetMax}
                  onChange={(e) => setBudgetMax(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] tabular-nums text-text-primary focus:border-primary focus:outline-none"
                />
              </label>
            </div>
          </section>

          <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-4">
            <h2 className="font-bold text-[16px] text-text-primary">۳. اطلاعات تماس و شرح پروژه</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-text-primary">نام برند</span>
                <input
                  type="text"
                  required
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-text-primary">نشانی سایت</span>
                <input
                  type="url"
                  dir="ltr"
                  value={siteUrl}
                  onChange={(e) => setSiteUrl(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-text-primary">شماره تماس</span>
                <input
                  type="tel"
                  required
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] tabular-nums text-text-primary focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-text-primary">ایمیل کاری</span>
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
                />
              </label>
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">توضیحات پروژه</span>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] leading-relaxed text-text-primary focus:border-primary focus:outline-none"
              />
            </label>
            <div className="p-3.5 rounded-xl border border-dashed border-border-strong bg-canvas flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-[12px] text-text-secondary">
                <Upload className="w-4 h-4 text-primary" />
                {fileName || 'پیوست فایل معرفی پروژه (اختیاری)'}
              </span>
              <label className="px-3 py-1.5 rounded-lg bg-surface border border-border text-[12px] font-medium cursor-pointer">
                انتخاب فایل
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => setFileName(e.target.files?.[0]?.name || '')}
                />
              </label>
            </div>
          </section>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleAddToCart}
              className="w-full py-3.5 rounded-xl border-2 border-primary bg-primary-soft text-on-primary-soft hover:bg-primary hover:text-on-primary text-[14px] font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>افزودن به سبد خرید</span>
            </button>
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[14px] font-bold inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <span>ثبت مستقیم درخواست</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </form>

        <aside className="lg:col-span-5 bg-surface border border-border rounded-2xl p-5 card-elevated lg:sticky lg:top-20 flex flex-col gap-4">
          <h2 className="font-bold text-[16px] text-text-primary pb-2 border-b border-border">
            خلاصه سفارش
          </h2>
          <div className="flex flex-col gap-3 text-[13px]">
            <div className="flex justify-between gap-2">
              <span className="text-text-secondary">خدمت:</span>
              <span className="font-bold text-text-primary text-left">{selected.name}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-text-secondary">زمان‌بندی:</span>
              <span className="text-text-primary">{timeline}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-text-secondary">تاریخ تحویل:</span>
              <span className="text-text-primary tabular-nums">
                {formatJalaliDisplay(dueDateJalali)}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-text-secondary">محدوده بودجه:</span>
              <span className="text-primary font-medium tabular-nums text-left">
                {formatToman(parseNumericInput(budgetMin))} تا{' '}
                {formatToman(parseNumericInput(budgetMax))}
              </span>
            </div>
            <div className="flex justify-between gap-2 pt-3 border-t border-border">
              <span className="text-text-secondary">قیمت پایه:</span>
              <span className="font-bold text-[15px] text-text-primary tabular-nums">
                {formatToman(selected.basePriceToman)}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            className="w-full py-2.5 rounded-xl bg-geo-teal hover:opacity-95 text-on-geo-teal text-[13px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>ادامه به سبد خرید و پیش‌فاکتور</span>
          </button>
        </aside>
      </div>
    </AppShell>
  );
}
