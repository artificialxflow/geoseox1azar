'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Send, Clock, CheckCircle2, Image as ImageIcon } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { SafeImage } from '@/components/shared/SafeImage';
import { JalaliDatePicker } from '@/components/shared/JalaliDatePicker';
import { useApp } from '@/context/AppContext';
import { formatJalaliKey, getTodayJalaliTehran } from '@/utils/jalali';
import { toPersianDigits } from '@/utils/format';

const COVER_OPTIONS = [
  { label: 'راهنمای خرید لپ‌تاپ', src: '/images/laptop-guide-cover.jpg', file: 'laptop-guide-cover.jpg' },
  { label: 'تصویر استودیویی محتوا', src: '/images/studio-cover-rag.jpg', file: 'studio-cover-rag.jpg' },
];

export default function StudioPage() {
  const router = useRouter();
  const { state, updateStudioDoc, saveStudioToQueue, publishStudioNow } = useApp();
  const doc = state.studioDoc;
  const [scheduleDate, setScheduleDate] = useState(() =>
    formatJalaliKey(getTodayJalaliTehran())
  );
  const [scheduleTime, setScheduleTime] = useState(
    state.publishSettings.scheduleSlots[0] || '14:00'
  );

  const geoChecks = [
    { label: 'پاسخ مستقیم (Direct Answer) در ابتدای متن', done: doc.directAnswer.trim().length > 20 },
    { label: 'ساختار متاتایتل و متادیسکریپشن کامل', done: doc.metaTitle.trim().length > 10 && doc.metaDescription.trim().length > 20 },
    { label: 'داده ساختاریافته (Schema JSON-LD)', done: doc.hasSchema },
    { label: 'بخش سؤالات متداول (FAQ)', done: doc.hasFaq },
    { label: 'جدول مقایسه ویژگی‌ها', done: doc.hasComparisonTable },
  ];
  const completedChecks = geoChecks.filter((c) => c.done).length;
  const geoScore = Math.round((completedChecks / geoChecks.length) * 100);

  const handleToggleHeading = (id: string) => {
    updateStudioDoc({
      headings: doc.headings.map((h) => (h.id === id ? { ...h, checked: !h.checked } : h)),
    });
  };

  const handleToggleLink = (id: string) => {
    updateStudioDoc({
      links: doc.links.map((l) => (l.id === id ? { ...l, checked: !l.checked } : l)),
    });
  };

  return (
    <AppShell
      title="استودیوی تولید محتوا و چک‌لیست GEO"
      stepText="گام ۵"
      subtitle={doc.lastSavedText}
      headerAction={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              saveStudioToQueue(scheduleDate, scheduleTime);
              router.push('/publishing');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[12px] font-medium text-text-primary cursor-pointer whitespace-nowrap"
          >
            <Clock className="w-4 h-4 text-primary" />
            <span>افزودن به صف انتشار</span>
          </button>
          <button
            type="button"
            onClick={() => {
              publishStudioNow();
              router.push('/publishing');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-geo-teal hover:opacity-95 text-on-geo-teal text-[12px] font-medium cursor-pointer whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            <span>انتشار فوری</span>
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Main Editor (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-5 min-w-0">
          <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-medium text-text-primary">عنوان اصلی محتوا</span>
              <input
                type="text"
                value={doc.title}
                onChange={(e) => updateStudioDoc({ title: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas font-bold text-[15px] text-text-primary focus:border-primary focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-medium text-text-primary">نامک انگلیسی (Slug)</span>
                <input
                  type="text"
                  dir="ltr"
                  value={doc.slug}
                  onChange={(e) => updateStudioDoc({ slug: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-medium text-text-primary">مسیر درخت موضوعی</span>
                <input
                  type="text"
                  value={doc.folderPath}
                  onChange={(e) => updateStudioDoc({ folderPath: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-medium text-on-geo-teal-soft">
                پاسخ مستقیم (Direct Answer) برای نقل‌قول در هوش مصنوعی
              </span>
              <textarea
                rows={3}
                value={doc.directAnswer}
                onChange={(e) => updateStudioDoc({ directAnswer: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl border border-geo-teal/40 bg-geo-teal-soft/35 text-[13px] leading-relaxed text-text-primary focus:border-geo-teal focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-medium text-text-primary">متن اصلی مقاله (Markdown)</span>
              <textarea
                rows={8}
                value={doc.markdownBody}
                onChange={(e) => updateStudioDoc({ markdownBody: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] leading-7 text-text-primary focus:border-primary focus:outline-none"
              />
            </label>
          </section>

          {/* Cover & SEO */}
          <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-4">
            <h2 className="font-bold text-[16px] text-text-primary flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-primary" />
              <span>تصویر کاور و تنظیمات سئو</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {COVER_OPTIONS.map((cov) => {
                const active = doc.coverImage === cov.src;
                return (
                  <button
                    key={cov.src}
                    type="button"
                    onClick={() =>
                      updateStudioDoc({ coverImage: cov.src, coverFilename: cov.file })
                    }
                    className={`rounded-xl overflow-hidden text-right transition-all cursor-pointer ${
                      active ? 'border-2 border-primary' : 'border border-border opacity-85 hover:opacity-100'
                    }`}
                  >
                    <SafeImage
                      src={cov.src}
                      alt={cov.label}
                      width={480}
                      height={270}
                      className="w-full h-36 object-cover"
                    />
                    <div className="p-2.5 bg-canvas text-[12px] font-medium text-text-primary flex items-center justify-between">
                      <span>{cov.label}</span>
                      {active && <span className="text-primary">انتخاب‌شده</span>}
                    </div>
                  </button>
                );
              })}
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-medium text-text-primary">عنوان سئو (Meta Title)</span>
              <input
                type="text"
                value={doc.metaTitle}
                onChange={(e) => updateStudioDoc({ metaTitle: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-medium text-text-primary">
                توضیحات سئو (Meta Description)
              </span>
              <textarea
                rows={2}
                value={doc.metaDescription}
                onChange={(e) => updateStudioDoc({ metaDescription: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
              />
            </label>
          </section>
        </div>

        {/* Sidebar Checklist & Schedule (4 cols) */}
        <aside className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-20 min-w-0">
          <section className="bg-surface border border-border rounded-2xl p-4 sm:p-5 card-elevated flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-border">
              <h2 className="font-bold text-[15px] text-text-primary">آمادگی دیده‌شدن در AI</h2>
              <span className="font-bold text-[16px] text-on-geo-teal-soft tabular-nums">
                {toPersianDigits(geoScore)}٪
              </span>
            </div>

            <div className="flex flex-col gap-2 text-[13px]">
              {geoChecks.map((check) => (
                <div key={check.label} className="flex items-start gap-2">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      check.done ? 'text-geo-teal' : 'text-border-strong'
                    }`}
                  />
                  <span className={check.done ? 'text-text-primary' : 'text-text-muted'}>
                    {check.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2 pt-3 border-t border-border text-[13px]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={doc.hasSchema}
                  onChange={(e) => updateStudioDoc({ hasSchema: e.target.checked })}
                  className="accent-primary w-4 h-4"
                />
                <span>افزودن Schema ساختاریافته</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={doc.hasFaq}
                  onChange={(e) => updateStudioDoc({ hasFaq: e.target.checked })}
                  className="accent-primary w-4 h-4"
                />
                <span>افزودن بخش سؤالات متداول</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={doc.hasComparisonTable}
                  onChange={(e) => updateStudioDoc({ hasComparisonTable: e.target.checked })}
                  className="accent-primary w-4 h-4"
                />
                <span>افزودن جدول مقایسه محصولات</span>
              </label>
            </div>
          </section>

          <section className="bg-surface border border-border rounded-2xl p-4 sm:p-5 card-elevated flex flex-col gap-3">
            <h2 className="font-bold text-[15px] text-text-primary">تیترها و لینک‌های داخلی</h2>
            <div className="flex flex-col gap-2 text-[12px]">
              {doc.headings.map((h) => (
                <label key={h.id} className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={h.checked}
                    onChange={() => handleToggleHeading(h.id)}
                    className="accent-primary w-4 h-4 mt-0.5 shrink-0"
                  />
                  <span className="text-text-secondary leading-snug">{h.text}</span>
                </label>
              ))}
            </div>
            <div className="pt-2 border-t border-border flex flex-col gap-2 text-[12px]">
              {doc.links.map((lnk) => (
                <label key={lnk.id} className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={lnk.checked}
                    onChange={() => handleToggleLink(lnk.id)}
                    className="accent-geo-teal w-4 h-4 mt-0.5 shrink-0"
                  />
                  <span className="text-text-primary">
                    {lnk.title} ·{' '}
                    <span className="text-text-muted tabular-nums">
                      ارتباط {toPersianDigits(lnk.relevanceScore)}٪
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </section>

          <section className="bg-surface border border-border rounded-2xl p-4 sm:p-5 card-elevated flex flex-col gap-3">
            <h2 className="font-bold text-[15px] text-text-primary">زمان‌بندی سریع (شمسی)</h2>
            <JalaliDatePicker
              label="تاریخ ارسال"
              value={scheduleDate}
              onChange={setScheduleDate}
            />
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">ساعت ارسال (تهران)</span>
              <select
                value={scheduleTime}
                onChange={(e) => setScheduleTime(e.target.value)}
                className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px] tabular-nums text-text-primary focus:border-primary focus:outline-none"
              >
                {state.publishSettings.scheduleSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {toPersianDigits(slot)}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={() => {
                saveStudioToQueue(scheduleDate, scheduleTime);
                router.push('/publishing');
              }}
              className="w-full py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[13px] font-medium cursor-pointer"
            >
              ذخیره در صف انتشار
            </button>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
