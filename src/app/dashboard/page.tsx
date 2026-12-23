'use client';

import Link from 'next/link';
import {
  SlidersHorizontal,
  SearchCheck,
  FolderTree,
  FileEdit,
  Send,
  ArrowLeft,
  Wrench,
  Clock,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useApp } from '@/context/AppContext';
import { formatNumber, formatToman, toPersianDigits } from '@/utils/format';
import { formatJalaliDisplay } from '@/utils/jalali';

const WIZARD_STEPS = [
  {
    step: 'گام ۱ و ۲',
    title: 'نوع سایت و کتابچه برند',
    desc: 'انتخاب فروشگاه یا مجله و تعریف لحن و مخاطب برند.',
    href: '/setup',
    icon: SlidersHorizontal,
  },
  {
    step: 'گام ۳',
    title: 'کلیدواژه و سرچ کنسول',
    desc: 'مدیریت کلمات کلیدی و کشف فرصت‌های گوگل.',
    href: '/keywords',
    icon: SearchCheck,
  },
  {
    step: 'گام ۴',
    title: 'درخت موضوعی و پوشه‌ها',
    desc: 'چیدمان محتوای ستونی و زیرمجموعه‌ها بدون تکرار.',
    href: '/clusters',
    icon: FolderTree,
  },
  {
    step: 'گام ۵',
    title: 'استودیوی تولید محتوا و GEO',
    desc: 'تدوین پاسخ مستقیم، متاتگ، کاور و چک‌لیست AI.',
    href: '/studio',
    icon: FileEdit,
  },
  {
    step: 'گام ۶',
    title: 'انتشار و کانال‌های ایرانی',
    desc: 'زمان‌بندی شمسی و اتصال به وردپرس، ترب، بله و ایتا.',
    href: '/publishing',
    icon: Send,
  },
];

export default function DashboardPage() {
  const { state } = useApp();
  const activeProject = state.projects[state.activeProjectId];
  const connectedCount = state.publishSettings.channels.filter((c) => c.connected).length;
  const totalTopics = state.folders.reduce((sum, f) => sum + f.items.length, 0);
  const readyQueueCount = state.queue.filter(
    (q) => q.status === 'ready' || q.status === 'sending'
  ).length;
  const pendingOrdersTotal = state.orders
    .filter((o) => o.status === 'pending')
    .reduce((sum, o) => sum + o.basePriceToman, 0);

  return (
    <AppShell
      title="داشبورد و خلاصه وضعیت"
      subtitle={`پروژه فعال: ${activeProject.name} · ${activeProject.domain}`}
      headerAction={
        <Link
          href="/studio"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[13px] font-medium whitespace-nowrap"
        >
          <FileEdit className="w-4 h-4" />
          <span>ورود به استودیوی محتوا</span>
        </Link>
      }
    >
      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface border border-border rounded-2xl p-4 card-elevated flex flex-col gap-1">
          <span className="text-[12px] text-text-secondary">کلیدواژه‌های فعال</span>
          <span className="font-bold text-[24px] text-text-primary tabular-nums">
            {formatNumber(state.keywords.length)}
          </span>
          <span className="text-[12px] text-on-geo-teal-soft">
            {formatNumber(state.gscOpportunities.length)} فرصت سرچ کنسول
          </span>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-4 card-elevated flex flex-col gap-1">
          <span className="text-[12px] text-text-secondary">پوشه‌ها و عناوین موضوعی</span>
          <span className="font-bold text-[24px] text-text-primary tabular-nums">
            {formatNumber(totalTopics)}
          </span>
          <span className="text-[12px] text-text-muted">
            در {formatNumber(state.folders.length)} پوشه اصلی
          </span>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-4 card-elevated flex flex-col gap-1">
          <span className="text-[12px] text-text-secondary">صف انتشار و کانال‌ها</span>
          <span className="font-bold text-[24px] text-primary tabular-nums">
            {formatNumber(readyQueueCount)}
          </span>
          <span className="text-[12px] text-text-muted">
            {toPersianDigits(connectedCount)} از{' '}
            {toPersianDigits(state.publishSettings.channels.length)} کانال متصل
          </span>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-4 card-elevated flex flex-col gap-1">
          <span className="text-[12px] text-text-secondary">برآورد سفارش‌های در انتظار</span>
          <span className="font-bold text-[19px] leading-8 text-text-primary tabular-nums">
            {formatToman(pendingOrdersTotal)}
          </span>
          <span className="text-[12px] text-on-warning-soft">
            {formatNumber(state.orders.length)} سفارش ثبت‌شده
          </span>
        </div>
      </section>

      {/* Unlocked 6-Step Journey */}
      <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-[17px] text-text-primary">
              مسیر ۶ مرحله‌ای تولید و انتشار (آزاد و بدون قفل)
            </h2>
            <p className="text-[13px] text-text-secondary mt-0.5">
              هر زمان می‌توانید مستقیماً وارد هر گام شوید و تنظیمات قبلی را ویرایش کنید.
            </p>
          </div>
          <Link
            href="/setup"
            className="text-[13px] font-medium text-primary hover:underline whitespace-nowrap"
          >
            ویرایش نوع سایت و برند
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {WIZARD_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group p-4 rounded-xl bg-canvas border border-border hover:border-primary transition-colors flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="w-9 h-9 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-medium text-text-muted">{item.step}</span>
                </div>
                <div>
                  <h3 className="font-bold text-[14px] text-text-primary group-hover:text-primary transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-[12px] text-text-secondary mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[12px] font-medium text-primary">
                  <span>ورود به بخش</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </span>
              </Link>
            );
          })}

          <Link
            href="/services"
            className="group p-4 rounded-xl bg-primary-soft/60 border border-primary/25 hover:border-primary transition-colors flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="w-9 h-9 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0">
                <Wrench className="w-5 h-5" />
              </span>
              <span className="text-[11px] font-medium text-on-primary-soft">اختصاصی</span>
            </div>
            <div>
              <h3 className="font-bold text-[14px] text-text-primary">
                ثبت سفارش خدمات اختصاصی
              </h3>
              <p className="text-[12px] text-text-secondary mt-1 leading-relaxed">
                طراحی سایت، CRM/ERP، اتوماسیون فروش و ویدیوی هوش مصنوعی.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-[12px] font-medium text-primary">
              <span>مشاهده تعرفه و ثبت سفارش</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </span>
          </Link>
        </div>
      </section>

      {/* Bottom Split: Queue Snapshot + Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold text-[16px] text-text-primary">آخرین موارد صف انتشار</h2>
            <Link href="/publishing" className="text-[12px] font-medium text-primary hover:underline">
              مدیریت صف
            </Link>
          </div>
          <div className="flex flex-col gap-2.5">
            {state.queue.slice(0, 4).map((q) => (
              <div
                key={q.id}
                className="p-3 rounded-xl bg-canvas border border-border flex flex-wrap items-center justify-between gap-2 text-[13px]"
              >
                <div className="min-w-0">
                  <p className="font-medium text-text-primary truncate">{q.title}</p>
                  <p className="text-[12px] text-text-muted mt-0.5 tabular-nums">
                    {q.platform} · {formatJalaliDisplay(q.scheduledDateJalali)} · ساعت{' '}
                    {toPersianDigits(q.scheduledTime)}
                  </p>
                </div>
                <span
                  className={`text-[12px] font-medium shrink-0 ${
                    q.status === 'published'
                      ? 'text-on-geo-teal-soft'
                      : q.status === 'failed'
                        ? 'text-error'
                        : 'text-on-warning-soft'
                  }`}
                >
                  {q.status === 'published'
                    ? 'منتشرشده'
                    : q.status === 'failed'
                      ? 'نیاز به بررسی'
                      : q.status === 'sending'
                        ? 'در حال ارسال'
                        : 'آماده ارسال'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold text-[16px] text-text-primary">آخرین فعالیت‌ها</h2>
            <Link href="/admin" className="text-[12px] font-medium text-primary hover:underline">
              پنل ادمین
            </Link>
          </div>
          <div className="flex flex-col gap-2.5">
            {state.activities.slice(0, 5).map((act) => (
              <div key={act.id} className="p-3 rounded-xl bg-canvas flex flex-col gap-1 text-[12px]">
                <span className="text-text-primary leading-relaxed">{act.text}</span>
                <span className="text-text-muted inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {act.timeAgo}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </AppShell>
  );
}
