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
  Copy,
  RefreshCw,
  Loader2,
  Bot,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { SafeImage } from '@/components/shared/SafeImage';
import { JalaliDatePicker } from '@/components/shared/JalaliDatePicker';
import { VisibilityRingGauge } from '@/components/shared/Charts';
import { useApp } from '@/context/AppContext';
import type { PublishCadence, WordRangeOption } from '@/types';
import { formatJalaliDisplay, formatJalaliKey, getTodayJalaliTehran } from '@/utils/jalali';
import { formatNumber, parseNumericInput, toPersianDigits } from '@/utils/format';
import { generateEditorialCoverDataUrl } from '@/utils/aiCover';

const COVER_OPTIONS = [
  { label: 'راهنمای خرید لپ‌تاپ', src: '/images/laptop-guide-cover.jpg', file: 'laptop-guide-cover.jpg' },
  { label: 'تصویر استودیویی محتوا', src: '/images/studio-cover-rag.jpg', file: 'studio-cover-rag.jpg' },
];

const WORD_RANGE_OPTIONS: Array<{ value: WordRangeOption; label: string; hint: string }> = [
  { value: '800', label: '۸۰۰ کلمه', hint: 'کوتاه و سریع' },
  { value: '1200-1500', label: '۱٬۲۰۰ تا ۱٬۵۰۰ کلمه', hint: 'استاندارد سئو و هوش مصنوعی' },
  { value: '2200+', label: '۲٬۲۰۰+ کلمه', hint: 'مقاله جامع و مرجع' },
  { value: 'custom', label: 'دلخواه', hint: 'تعیین عدد دقیق' },
];

const CADENCE_OPTIONS: Array<{ value: PublishCadence; label: string; desc: string }> = [
  { value: 'daily', label: 'روزانه', desc: 'انتشار یک مطلب در هر روز' },
  { value: 'every-other-day', label: 'یک روز در میان', desc: 'تعادل مناسب برای سایت‌های در حال رشد' },
  { value: 'weekly', label: 'هفتگی', desc: 'یک مقاله جامع در هفته' },
  { value: 'custom-date', label: 'تاریخ دلخواه شمسی', desc: 'تنظیم دستی روز انتشار' },
];

type StudioTab = 'content' | 'seo' | 'schedule';

export default function StudioPage() {
  const router = useRouter();
  const { state, updateStudioDoc, saveStudioToQueue, publishStudioNow, notify } = useApp();
  const doc = state.studioDoc;
  const activeProject = state.projects[state.activeProjectId];
  const brandBook = state.brandBooks[state.activeProjectId];

  const [activeTab, setActiveTab] = useState<StudioTab>('content');
  const [generatingCover, setGeneratingCover] = useState(false);
  const [llmsVersion, setLlmsVersion] = useState(1);
  const [scheduleDate, setScheduleDate] = useState(() =>
    formatJalaliKey(getTodayJalaliTehran())
  );
  const [scheduleTime, setScheduleTime] = useState(
    state.publishSettings.scheduleSlots[0] || '14:00'
  );

  const wordRange = doc.targetWordRange || '1200-1500';
  const publishCadence = doc.publishCadence || 'daily';

  const llmsTxtContent = [
    `# ${brandBook.siteName || activeProject.name}`,
    `> ${(brandBook.siteDescription || activeProject.name).trim()}`,
    '',
    `Website: https://${activeProject.domain}`,
    `SiteType: ${activeProject.siteType}`,
    `Updated: ${formatJalaliKey(getTodayJalaliTehran())} (v${llmsVersion})`,
    '',
    '## Featured Article',
    `- [${doc.title}](https://${activeProject.domain}/blog/${doc.slug || 'article'}): ${doc.directAnswer.trim() || doc.metaDescription}`,
    '',
    '## Topic Clusters',
    ...state.folders.slice(0, 6).map(
      (f) => `- [${f.title}](https://${activeProject.domain}/blog/${f.id}): ${f.summary}`
    ),
    '',
    '## Key Brand Advantages',
    `- ${(brandBook.advantages || 'پشتیبانی، گارانتی و راهنمای تخصصی').trim()}`,
  ].join('\n');

  const geoChecks = [
    { label: 'پاسخ کوتاه برای هوش مصنوعی در ابتدای متن', done: doc.directAnswer.trim().length > 20 },
    {
      label: 'عنوان و توضیحات نمایش در گوگل کامل است',
      done: doc.metaTitle.trim().length > 10 && doc.metaDescription.trim().length > 20,
    },
    { label: 'داده‌های ساختاریافته فعال است', done: doc.hasSchema },
    { label: 'بخش سؤالات متداول درج شده است', done: doc.hasFaq },
    { label: 'جدول مقایسه ویژگی‌ها فعال است', done: doc.hasComparisonTable },
    { label: 'فایل llms.txt برای خوانایی هوش مصنوعی آماده است', done: doc.hasLlmsTxt },
  ];
  const completedChecks = geoChecks.filter((c) => c.done).length;
  const visibilityScore = Math.round((completedChecks / geoChecks.length) * 100);

  const handleGenerateCover = () => {
    if (generatingCover) return;
    setGeneratingCover(true);
    const promptText = doc.imagePrompt?.trim() || doc.title;
    window.setTimeout(() => {
      const nextCover = generateEditorialCoverDataUrl(promptText, activeProject.name);
      updateStudioDoc({
        coverImage: nextCover,
        coverFilename: `ai-cover-${Date.now()}.svg`,
        imagePrompt: promptText,
      });
      setGeneratingCover(false);
      notify('تصویر کاور اختصاصی با هوش مصنوعی ساخته شد.', 'success');
    }, 350);
  };

  const handleCopyLlms = async () => {
    try {
      await navigator.clipboard.writeText(llmsTxtContent);
      notify('متن فایل llms.txt در حافظه کپی شد.', 'success');
    } catch {
      notify('امکان کپی خودکار در مرورگر فراهم نشد؛ متن را به‌صورت دستی کپی کنید.', 'info');
    }
  };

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

              {/* Target Word Count Selector */}
              <div className="flex flex-col gap-2">
                <span className="text-[12px] font-bold text-text-primary">
                  حجم و تعداد کلمات هدف مقاله
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {WORD_RANGE_OPTIONS.map((opt) => {
                    const active = wordRange === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => updateStudioDoc({ targetWordRange: opt.value })}
                        className={`p-2.5 rounded-xl border text-right transition-colors cursor-pointer ${
                          active
                            ? 'bg-primary-soft border-primary text-primary'
                            : 'bg-canvas border-border text-text-primary hover:border-border-strong'
                        }`}
                      >
                        <p className="text-[12px] font-bold tabular-nums">{opt.label}</p>
                        <p className="text-[10px] text-text-muted mt-0.5">{opt.hint}</p>
                      </button>
                    );
                  })}
                </div>
                {wordRange === 'custom' && (
                  <label className="flex items-center gap-2 text-[12px] text-text-secondary mt-1">
                    <span>تعداد کلمه دلخواه:</span>
                    <input
                      type="number"
                      min={300}
                      max={6000}
                      step={100}
                      value={doc.customWordCount || 1350}
                      onChange={(e) =>
                        updateStudioDoc({
                          customWordCount: Math.max(300, Math.round(parseNumericInput(e.target.value))),
                        })
                      }
                      className="w-28 px-3 py-1.5 rounded-lg border border-border bg-canvas text-[13px] font-bold tabular-nums text-text-primary focus:border-primary focus:outline-none"
                    />
                    <span className="tabular-nums text-text-muted">
                      ({formatNumber(doc.customWordCount || 1350)} کلمه)
                    </span>
                  </label>
                )}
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

              <div className="pt-3 border-t border-border flex flex-col gap-3">
                <p className="text-[12px] font-bold text-text-primary flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-primary" />
                  <span>ساخت و انتخاب تصویر کاور مقاله</span>
                </p>

                <div className="p-3.5 rounded-xl bg-primary-soft/35 border border-primary/25 flex flex-col gap-2.5">
                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-bold text-text-primary">
                      توضیح تصویر مورد نظر برای هوش مصنوعی
                    </span>
                    <textarea
                      rows={2}
                      value={doc.imagePrompt || ''}
                      onChange={(e) => updateStudioDoc({ imagePrompt: e.target.value })}
                      placeholder="مثلاً: تصویر مدرن و روشن از لپ‌تاپ حرفه‌ای روی میز مینیمال همراه با نمودار مقایسه..."
                      className="px-3 py-2 rounded-xl border border-border bg-surface text-[12px] leading-relaxed text-text-primary focus:border-primary focus:outline-none"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateCover}
                    disabled={generatingCover}
                    className="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-60 text-on-primary text-[12px] font-bold cursor-pointer"
                  >
                    {generatingCover ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                    <span>ساخت تصویر با هوش مصنوعی</span>
                  </button>
                </div>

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
                          className="w-full h-28 object-cover"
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
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-geo-teal-soft/35 border border-geo-teal/35 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(doc.hasLlmsTxt)}
                    onChange={(e) => updateStudioDoc({ hasLlmsTxt: e.target.checked })}
                    className="accent-geo-teal w-4 h-4"
                  />
                  <span className="font-bold text-text-primary">
                    فعال‌سازی فایل راهنمای هوش مصنوعی (llms.txt)
                  </span>
                </label>
              </div>

              {/* llms.txt Live Preview Card */}
              <div className="rounded-2xl border border-geo-teal/35 bg-canvas p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Bot className="w-4 h-4 text-geo-teal" />
                    <h3 className="font-bold text-[14px] text-text-primary">
                      پیش‌نمایش زنده فایل llms.txt
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setLlmsVersion((v) => v + 1);
                        notify('پیش‌نمایش llms.txt به‌روزرسانی شد.', 'info');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-surface text-[11px] font-bold text-text-secondary hover:text-primary cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>به‌روزرسانی زنده</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyLlms}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-geo-teal text-on-geo-teal text-[11px] font-bold cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>کپی llms.txt</span>
                    </button>
                  </div>
                </div>
                <p className="text-[12px] text-text-secondary leading-relaxed">
                  این فایل به ابزارهای هوش مصنوعی کمک می‌کند نام برند، مقالات کلیدی و ساختار موضوعی سایت شما را دقیق‌تر بشناسند.
                </p>
                <pre
                  dir="ltr"
                  className="text-left text-[11px] leading-relaxed p-3 rounded-xl bg-surface border border-border overflow-x-auto text-text-primary font-mono"
                >
                  {llmsTxtContent}
                </pre>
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
              {/* Simple Publish Cadence Selector */}
              <div className="flex flex-col gap-2">
                <span className="text-[12px] font-bold text-text-primary">برنامه و ریتم انتشار</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {CADENCE_OPTIONS.map((opt) => {
                    const active = publishCadence === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => updateStudioDoc({ publishCadence: opt.value })}
                        className={`p-3 rounded-xl border text-right transition-colors cursor-pointer ${
                          active
                            ? 'bg-primary-soft border-primary'
                            : 'bg-canvas border-border hover:border-border-strong'
                        }`}
                      >
                        <p className={`text-[13px] font-bold ${active ? 'text-primary' : 'text-text-primary'}`}>
                          {opt.label}
                        </p>
                        <p className="text-[11px] text-text-secondary mt-0.5">{opt.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {publishCadence === 'custom-date' && (
                <JalaliDatePicker
                  label="تاریخ انتشار دلخواه (شمسی)"
                  value={scheduleDate}
                  onChange={setScheduleDate}
                />
              )}

              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-bold text-text-primary">
                  ساعت پیشنهادی ارسال (به وقت تهران)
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
                    : 'سایت اختصاصی (API)'}
                </strong>{' '}
                · ریتم:{' '}
                <strong className="text-text-primary">
                  {CADENCE_OPTIONS.find((c) => c.value === publishCadence)?.label}
                </strong>
                {publishCadence === 'custom-date' ? ` · ${formatJalaliDisplay(scheduleDate)}` : ''} · ساعت{' '}
                {toPersianDigits(scheduleTime)}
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
            <div className="pt-3 border-t border-border flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('seo')}
                className="text-[12px] font-bold text-geo-teal hover:underline cursor-pointer"
              >
                مشاهده و ویرایش llms.txt
              </button>
              <button
                type="button"
                onClick={handleCopyLlms}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-geo-teal-soft text-on-geo-teal-soft text-[11px] font-bold cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>کپی سریع</span>
              </button>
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
