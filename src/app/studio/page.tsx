'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Send,
  Clock,
  CheckCircle2,
  Image as ImageIcon,
  FileText,
  Sparkles,
  CalendarClock,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { SafeImage } from '@/components/shared/SafeImage';
import { JalaliDatePicker } from '@/components/shared/JalaliDatePicker';
import { VisibilityRingGauge } from '@/components/shared/Charts';
import { useApp } from '@/context/AppContext';
import { formatJalaliDisplay, formatJalaliKey, getTodayJalaliTehran } from '@/utils/jalali';
import { toPersianDigits } from '@/utils/format';

const COVER_OPTIONS = [
  { label: 'راهنمای خرید لپ‌تاپ', src: '/images/laptop-guide-cover.jpg', file: 'laptop-guide-cover.jpg' },
  { label: 'تصویر استودیویی محتوا', src: '/images/studio-cover-rag.jpg', file: 'studio-cover-rag.jpg' },
];

type StudioTab = 'content' | 'seo' | 'schedule';

export default function StudioPage() {
  const router = useRouter();
  const { state, updateStudioDoc, saveStudioToQueue, publishStudioNow } = useApp();
  const doc = state.studioDoc;
  const activeProject = state.projects[state.activeProjectId];

  const [activeTab, setActiveTab] = useState<StudioTab>('content');
  const [scheduleDate, setScheduleDate] = useState(() =>
    formatJalaliKey(getTodayJalaliTehran())
  );
  const [scheduleTime, setScheduleTime] = useState(
    state.publishSettings.scheduleSlots[0] || '14:00'
  );

  const geoChecks = [
    { label: 'پاسخ کوتاه برای هوش مصنوعی در ابتدای متن', done: doc.directAnswer.trim().length > 20 },
    {
      label: 'عنوان و توضیحات نمایش در گوگل کامل است',
      done: doc.metaTitle.trim().length > 10 && doc.metaDescription.trim().length > 20,
    },
    { label: 'داده‌های ساختاریافته فعال است', done: doc.hasSchema },
    { label: 'بخش سؤالات متداول درج شده است', done: doc.hasFaq },
    { label: 'جدول مقایسه ویژگی‌ها فعال است', done: doc.hasComparisonTable },
  ];
  const completedChecks = geoChecks.filter((c) => c.done).length;
  const visibilityScore = Math.round((completedChecks / geoChecks.length) * 100);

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

  const tabs: Array<{ id: StudioTab; label: string; icon: typeof FileText }> = [
    { id: 'content', label: 'محتوا', icon: FileText },
    { id: 'seo', label: 'نمایش گوگل و هوش مصنوعی', icon: Sparkles },
    { id: 'schedule', label: 'زمان‌بندی و انتشار', icon: CalendarClock },
  ];

  return (
    <AppShell
      title="استودیوی تولید محتوا"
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
            <span>افزودن به صف</span>
          </button>
          <button
            type="button"
            onClick={() => {
              publishStudioNow();
              router.push('/publishing');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-geo-teal hover:opacity-95 text-on-geo-teal text-[12px] font-bold cursor-pointer whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            <span>انتشار فوری</span>
          </button>
        </div>
      }
    >
      {/* Desktop 2-Column Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Right Column (RTL): Tabbed Editor (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4 min-w-0">
          <div
            className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-surface border border-border card-elevated"
            role="tablist"
            aria-label="تب‌های استودیوی محتوا"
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
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 min-w-[110px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-[12px] sm:text-[13px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-text-secondary hover:text-text-primary hover:bg-canvas'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: Content */}
          {activeTab === 'content' && (
            <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-bold text-text-primary">عنوان اصلی محتوا</span>
                <input
                  type="text"
                  value={doc.title}
                  onChange={(e) => updateStudioDoc({ title: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas font-bold text-[15px] text-text-primary focus:border-primary focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-bold text-text-primary">نشانی کوتاه صفحه</span>
                  <input
                    type="text"
                    dir="ltr"
                    value={doc.slug}
                    onChange={(e) => updateStudioDoc({ slug: e.target.value })}
                    className="px-3.5 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-bold text-text-primary">مسیر درخت موضوعی</span>
                  <input
                    type="text"
                    value={doc.folderPath}
                    onChange={(e) => updateStudioDoc({ folderPath: e.target.value })}
                    className="px-3.5 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-bold text-on-geo-teal-soft">
                  پاسخ کوتاه برای هوش مصنوعی (در ابتدای مقاله)
                </span>
                <textarea
                  rows={3}
                  value={doc.directAnswer}
                  onChange={(e) => updateStudioDoc({ directAnswer: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-geo-teal/40 bg-geo-teal-soft/35 text-[13px] leading-relaxed text-text-primary focus:border-geo-teal focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-bold text-text-primary">
                  ویرایشگر متن اصلی مقاله
                </span>
                <textarea
                  rows={9}
                  value={doc.markdownBody}
                  onChange={(e) => updateStudioDoc({ markdownBody: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] leading-7 text-text-primary focus:border-primary focus:outline-none"
                />
              </label>

              <div className="pt-2 border-t border-border">
                <p className="text-[12px] font-bold text-text-primary mb-2.5 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-primary" />
                  <span>انتخاب تصویر کاور</span>
                </p>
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
                          active
                            ? 'border-2 border-primary'
                            : 'border border-border opacity-85 hover:opacity-100'
                        }`}
                      >
                        <SafeImage
                          src={cov.src}
                          alt={cov.label}
                          width={480}
                          height={270}
                          className="w-full h-32 object-cover"
                        />
                        <div className="p-2.5 bg-canvas text-[12px] font-medium text-text-primary flex items-center justify-between">
                          <span>{cov.label}</span>
                          {active && <span className="text-primary font-bold">انتخاب‌شده</span>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* TAB 2: Google & AI Visibility */}
          {activeTab === 'seo' && (
            <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-5">
              <div className="flex flex-col gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-bold text-text-primary">
                    عنوان نمایش در گوگل
                  </span>
                  <input
                    type="text"
                    value={doc.metaTitle}
                    onChange={(e) => updateStudioDoc({ metaTitle: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-bold text-text-primary">
                    توضیحات نمایش در گوگل
                  </span>
                  <textarea
                    rows={3}
                    value={doc.metaDescription}
                    onChange={(e) => updateStudioDoc({ metaDescription: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] leading-relaxed text-text-primary focus:border-primary focus:outline-none"
                  />
                </label>
              </div>

              <div className="pt-4 border-t border-border flex flex-col gap-2.5 text-[13px]">
                <h3 className="font-bold text-[14px] text-text-primary">
                  عناصر تقویتی دیده‌شدن در هوش مصنوعی
                </h3>
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-canvas border border-border cursor-pointer">
                  <input
                    type="checkbox"
                    checked={doc.hasSchema}
                    onChange={(e) => updateStudioDoc({ hasSchema: e.target.checked })}
                    className="accent-primary w-4 h-4"
                  />
                  <span className="font-medium text-text-primary">افزودن داده‌های ساختاریافته</span>
                </label>
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-canvas border border-border cursor-pointer">
                  <input
                    type="checkbox"
                    checked={doc.hasFaq}
                    onChange={(e) => updateStudioDoc({ hasFaq: e.target.checked })}
                    className="accent-primary w-4 h-4"
                  />
                  <span className="font-medium text-text-primary">افزودن بخش سؤالات متداول</span>
                </label>
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-canvas border border-border cursor-pointer">
                  <input
                    type="checkbox"
                    checked={doc.hasComparisonTable}
                    onChange={(e) => updateStudioDoc({ hasComparisonTable: e.target.checked })}
                    className="accent-primary w-4 h-4"
                  />
                  <span className="font-medium text-text-primary">افزودن جدول مقایسه محصولات</span>
                </label>
              </div>

              <div className="pt-4 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <h3 className="font-bold text-[13px] text-text-primary">تیترهای پیشنهادی</h3>
                  {doc.headings.map((h) => (
                    <label key={h.id} className="flex items-start gap-2 text-[12px] cursor-pointer">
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

                <div className="flex flex-col gap-2">
                  <h3 className="font-bold text-[13px] text-text-primary">لینک‌های داخلی پیشنهادی</h3>
                  {doc.links.map((lnk) => (
                    <label key={lnk.id} className="flex items-start gap-2 text-[12px] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={lnk.checked}
                        onChange={() => handleToggleLink(lnk.id)}
                        className="accent-geo-teal w-4 h-4 mt-0.5 shrink-0"
                      />
                      <span className="text-text-primary leading-snug">
                        {lnk.title} ·{' '}
                        <span className="text-text-muted tabular-nums">
                          ارتباط {toPersianDigits(lnk.relevanceScore)}٪
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* TAB 3: Schedule & Publish */}
          {activeTab === 'schedule' && (
            <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-4">
              <div>
                <h2 className="font-bold text-[16px] text-text-primary">
                  زمان‌بندی و ارسال به صف انتشار
                </h2>
                <p className="text-[12px] text-text-secondary mt-0.5">
                  تاریخ شمسی و نوبت ارسال را به وقت تهران انتخاب کنید.
                </p>
              </div>
              <JalaliDatePicker
                label="تاریخ انتشار (شمسی)"
                value={scheduleDate}
                onChange={setScheduleDate}
              />
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-bold text-text-primary">
                  نوبت ساعت ارسال (به وقت تهران)
                </span>
                <select
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] tabular-nums text-text-primary focus:border-primary focus:outline-none"
                >
                  {state.publishSettings.scheduleSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      ساعت {toPersianDigits(slot)} به وقت تهران
                    </option>
                  ))}
                </select>
              </label>

              <div className="p-3.5 rounded-xl bg-canvas border border-border text-[12px] text-text-secondary tabular-nums">
                مقصد پیش‌فرض:{' '}
                <strong className="text-text-primary">
                  {state.publishSettings.connectionType === 'wordpress'
                    ? 'وردپرس و ووکامرس'
                    : 'درگاه اتصال اختصاصی'}
                </strong>{' '}
                · {formatJalaliDisplay(scheduleDate)} · ساعت {toPersianDigits(scheduleTime)}
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    saveStudioToQueue(scheduleDate, scheduleTime);
                    router.push('/publishing');
                  }}
                  className="flex-1 min-w-[160px] py-2.5 px-4 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[13px] font-bold cursor-pointer"
                >
                  ذخیره در صف انتشار
                </button>
                <button
                  type="button"
                  onClick={() => {
                    publishStudioNow();
                    router.push('/publishing');
                  }}
                  className="flex-1 min-w-[160px] py-2.5 px-4 rounded-xl bg-geo-teal hover:opacity-95 text-on-geo-teal text-[13px] font-bold cursor-pointer"
                >
                  انتشار فوری روی سایت
                </button>
              </div>
            </section>
          )}
        </div>

        {/* Left Column (RTL): Sticky Live Preview & Score Ring (5 cols) */}
        <aside className="lg:col-span-5 flex flex-col gap-4 lg:sticky lg:top-20 min-w-0">
          {/* AI Visibility Score Ring */}
          <section className="bg-surface border border-border rounded-2xl p-4 sm:p-5 card-elevated flex flex-col gap-4">
            <VisibilityRingGauge score={visibilityScore} />
            <div className="flex flex-col gap-2 pt-3 border-t border-border text-[12px]">
              {geoChecks.map((check) => (
                <div key={check.label} className="flex items-start gap-2">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      check.done ? 'text-geo-teal' : 'text-border-strong'
                    }`}
                  />
                  <span className={check.done ? 'text-text-primary font-medium' : 'text-text-muted'}>
                    {check.label}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Live Short Answer Preview */}
          <section className="bg-surface border border-border rounded-2xl p-4 sm:p-5 card-elevated flex flex-col gap-3">
            <span className="text-[11px] font-bold text-on-geo-teal-soft">
              پیش‌نمایش زنده پاسخ کوتاه در هوش مصنوعی
            </span>
            <div className="p-3.5 rounded-xl bg-geo-teal-soft/50 border border-geo-teal/25 text-[13px] leading-relaxed text-text-primary">
              {doc.directAnswer.trim() ||
                'پاسخ کوتاه مقاله خود را در تب «محتوا» بنویسید تا پیش‌نمایش آن اینجا نمایش داده شود.'}
            </div>
            <div className="p-3.5 rounded-xl bg-canvas border border-border flex flex-col gap-1">
              <span className="text-[11px] text-text-muted truncate" dir="ltr">
                https://{activeProject.domain}/blog/{doc.slug || 'article'}
              </span>
              <span className="text-[14px] font-bold text-primary line-clamp-1">
                {doc.metaTitle || doc.title}
              </span>
              <p className="text-[12px] text-text-secondary line-clamp-2 leading-relaxed">
                {doc.metaDescription || 'توضیحات نمایش در گوگل هنوز وارد نشده است.'}
              </p>
            </div>
          </section>

          {/* Live Article Card Preview */}
          <section className="bg-surface border border-border rounded-2xl overflow-hidden card-elevated">
            <SafeImage
              src={doc.coverImage}
              alt={doc.title}
              width={640}
              height={320}
              className="w-full h-40 object-cover"
            />
            <div className="p-4 flex flex-col gap-1.5">
              <span className="text-[11px] text-text-muted truncate">{doc.folderPath}</span>
              <h3 className="font-bold text-[15px] text-text-primary leading-snug">{doc.title}</h3>
              <p className="text-[12px] text-text-secondary">
                {doc.hasFaq ? 'دارای سؤالات متداول · ' : ''}
                {doc.hasComparisonTable ? 'دارای جدول مقایسه · ' : ''}
                {doc.hasSchema ? 'داده ساختاریافته فعال' : 'داده ساختاریافته غیرفعال'}
              </p>
            </div>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
