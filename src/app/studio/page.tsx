'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Image as ImageIcon,
  FileText,
  Sparkles,
  Copy,
  RefreshCw,
  Loader2,
  Bot,
  Wand2,
  ArrowRight,
  Images,
  Settings2,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { SafeImage } from '@/components/shared/SafeImage';
import { VisibilityRingGauge } from '@/components/shared/Charts';
import { WizardStepper, WizardBottomBar } from '@/components/shared/WizardNav';
import { useApp } from '@/context/AppContext';
import type { StudioInlineImage, WordRangeOption } from '@/types';
import { formatJalaliKey, getTodayJalaliTehran } from '@/utils/jalali';
import { formatNumber, parseNumericInput } from '@/utils/format';
import { generateEditorialCoverDataUrl } from '@/utils/aiCover';

const WORD_RANGE_OPTIONS: Array<{ value: WordRangeOption; label: string; hint: string }> = [
  { value: '800', label: '۸۰۰ کلمه', hint: 'کوتاه و سریع' },
  { value: '1200-1500', label: '۱٬۲۰۰ تا ۱٬۵۰۰ کلمه', hint: 'استاندارد سئو و هوش مصنوعی' },
  { value: '2200+', label: '۲٬۲۰۰+ کلمه', hint: 'مقاله جامع و مرجع' },
  { value: 'custom', label: 'دلخواه', hint: 'تعیین عدد دقیق' },
];

type GenKey = 'article' | 'cover' | 'inlineImages' | 'seoLlms';

export default function StudioPage() {
  const { state, updateStudioDoc, notify } = useApp();
  const doc = state.studioDoc;
  const activeProject = state.projects[state.activeProjectId];
  const brandBook = state.brandBooks[state.activeProjectId];

  const [selectedTargets, setSelectedTargets] = useState<Record<GenKey, boolean>>({
    article: true,
    cover: true,
    inlineImages: true,
    seoLlms: true,
  });
  const [busyKey, setBusyKey] = useState<GenKey | 'batch' | null>(null);
  const [llmsVersion, setLlmsVersion] = useState(1);

  const wordRange = doc.targetWordRange || '1200-1500';
  const generatedFlags = doc.generatedFlags ?? {
    article: false,
    cover: false,
    inlineImages: false,
    seoLlms: false,
  };
  const inlinePrompts = doc.inlineImagePrompts ?? [];
  const inlineImages = doc.inlineImages ?? [];

  const activeTextProvider =
    state.aiSettings.providers.find((p) => p.id === state.aiSettings.defaultTextProviderId)?.label ||
    'GapGPT (گپ‌جی‌پی‌تی)';
  const activeImageProvider =
    state.aiSettings.providers.find((p) => p.id === state.aiSettings.defaultImageProviderId)
      ?.label || 'GapGPT (گپ‌جی‌پی‌تی)';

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
    ...state.folders
      .slice(0, 6)
      .map(
        (f) => `- [${f.title}](https://${activeProject.domain}/blog/${f.id}): ${f.summary}`
      ),
    '',
    '## Key Brand Advantages',
    `- ${(brandBook.advantages || 'پشتیبانی، گارانتی و راهنمای تخصصی').trim()}`,
  ].join('\n');

  const geoChecks = [
    {
      label: 'پاسخ کوتاه برای هوش مصنوعی آماده است',
      done: doc.directAnswer.trim().length > 20,
    },
    {
      label: 'عنوان و توضیحات نمایش در گوگل کامل است',
      done: doc.metaTitle.trim().length > 10 && doc.metaDescription.trim().length > 20,
    },
    { label: 'داده ساختاریافته فعال است', done: doc.hasSchema },
    { label: 'بخش سؤالات متداول درج شده است', done: doc.hasFaq },
    { label: 'فایل راهنمای هوش مصنوعی (llms.txt) آماده است', done: doc.hasLlmsTxt },
    { label: 'تصویر شاخص و تصاویر داخلی آماده است', done: Boolean(doc.coverImage) && inlineImages.length > 0 },
  ];
  const visibilityScore = Math.round(
    (geoChecks.filter((c) => c.done).length / geoChecks.length) * 100
  );

  const buildArticlePatch = () => {
    const wordNote =
      wordRange === 'custom'
        ? `${formatNumber(doc.customWordCount || 1350)} کلمه`
        : WORD_RANGE_OPTIONS.find((w) => w.value === wordRange)?.label || '۱٬۲۰۰ تا ۱٬۵۰۰ کلمه';
    const nextDirectAnswer = `پاسخ کوتاه: برای نتیجه مطمئن در موضوع «${doc.title}»، ابتدا نیاز واقعی و بودجه خود را مشخص کنید و سپس بر اساس معیارهای مقایسه و پشتیبانی معتبر در ${brandBook.siteName || activeProject.name} انتخاب نهایی را انجام دهید.`;
    const nextBody = [
      `## مقدمه و جمع‌بندی سریع`,
      `این مقاله با هدف پوشش کامل موضوع «${doc.title}» (حجم هدف: ${wordNote}) و بر پایه راهنمای لحن ${brandBook.tone || 'تخصصی و شفاف'} تولید شده است.`,
      '',
      `## معیارهای اصلی برای تصمیم‌گیری`,
      `- بررسی تناسب ویژگی‌ها با نیاز روزمره کاربر`,
      `- مقایسه هزینه واقعی در کنار کیفیت ساخت و خدمات پس از فروش`,
      `- توجه به ضمانت معتبر و پاسخ‌گویی شفاف فروشنده (${brandBook.siteName || activeProject.name})`,
      '',
      `## جدول مقایسه سریع گزینه‌ها`,
      `| معیار | گزینه اقتصادی | گزینه متوازن (پیشنهادی) | گزینه حرفه‌ای |`,
      `| --- | --- | --- | --- |`,
      `| کارایی | مناسب کارهای سبک | مناسب استفاده روزمره و کاری | مناسب پروژه‌های سنگین |`,
      `| ارزش خرید | بالا | بسیار بالا | تخصصی |`,
      '',
      `## سؤالات متداول کاربران`,
      `**۱. بهترین زمان برای اقدام یا خرید در موضوع «${doc.title}» چه موقع است؟**`,
      `زمانی که نیاز اصلی شما روشن باشد و حداقل دو گزینه هم‌رده را کنار هم مقایسه کرده باشید.`,
      '',
      `**۲. چرا خدمات ${brandBook.siteName || activeProject.name} پیشنهاد می‌شود؟**`,
      `${brandBook.advantages || 'ارسال سریع، ضمانت اصالت و مشاوره تخصصی پیش از خرید.'}`,
    ].join('\n');
    return {
      directAnswer: nextDirectAnswer,
      markdownBody: nextBody,
      hasFaq: true,
      hasComparisonTable: true,
    };
  };

  const buildCoverPatch = () => {
    const prompt = doc.imagePrompt?.trim() || doc.title;
    return {
      coverImage: generateEditorialCoverDataUrl(prompt, activeProject.name, 0),
      coverFilename: `cover-${doc.slug || Date.now()}.svg`,
    };
  };

  const buildInlineImagesPatch = (): { inlineImages: StudioInlineImage[] } => {
    const prompts =
      inlinePrompts.length > 0
        ? inlinePrompts
        : [
            `اینفوگرافیک مقایسه معیارهای کلیدی برای ${doc.title}`,
            `چک‌لیست انتخاب نهایی در ${brandBook.siteName || activeProject.name}`,
          ];
    return {
      inlineImages: prompts.map((p, idx) => ({
        id: `inl-${Date.now()}-${idx}`,
        sectionTitle: `تصویر بخش ${formatNumber(idx + 1)}`,
        prompt: p,
        imageUrl: generateEditorialCoverDataUrl(p, activeProject.name, idx + 1),
      })),
    };
  };

  const buildSeoLlmsPatch = () => {
    setLlmsVersion((v) => v + 1);
    return {
      metaTitle: `${doc.title} | ${brandBook.siteName || activeProject.name}`,
      metaDescription: `بررسی تخصصی «${doc.title}» همراه با پاسخ کوتاه، جدول مقایسه و راهنمای تصمیم‌گیری در ${brandBook.siteName || activeProject.name}.`,
      hasSchema: true,
      hasLlmsTxt: true,
    };
  };

  const runGenerate = (key: GenKey) => {
    if (busyKey) return;
    setBusyKey(key);
    window.setTimeout(() => {
      if (key === 'article') {
        updateStudioDoc({
          ...buildArticlePatch(),
          generatedFlags: { ...generatedFlags, article: true },
        });
        notify(`متن مقاله با ${activeTextProvider} تولید شد.`, 'success');
      } else if (key === 'cover') {
        updateStudioDoc({
          ...buildCoverPatch(),
          generatedFlags: { ...generatedFlags, cover: true },
        });
        notify(`تصویر شاخص با ${activeImageProvider} ساخته شد.`, 'success');
      } else if (key === 'inlineImages') {
        updateStudioDoc({
          ...buildInlineImagesPatch(),
          generatedFlags: { ...generatedFlags, inlineImages: true },
        });
        notify(`تصاویر داخل صفحه با ${activeImageProvider} ساخته شدند.`, 'success');
      } else {
        updateStudioDoc({
          ...buildSeoLlmsPatch(),
          generatedFlags: { ...generatedFlags, seoLlms: true },
        });
        notify('تنظیمات سئو و فایل llms.txt با موفقیت تولید شد.', 'success');
      }
      setBusyKey(null);
    }, 350);
  };

  const runSelectedBatch = () => {
    if (busyKey) return;
    const keys = (Object.keys(selectedTargets) as GenKey[]).filter((k) => selectedTargets[k]);
    if (keys.length === 0) {
      notify('حداقل یک مورد را برای تولید انتخاب کنید.', 'warning');
      return;
    }
    setBusyKey('batch');
    window.setTimeout(() => {
      let patch: Partial<typeof doc> = {};
      const nextFlags = { ...generatedFlags };
      if (selectedTargets.article) {
        patch = { ...patch, ...buildArticlePatch() };
        nextFlags.article = true;
      }
      if (selectedTargets.cover) {
        patch = { ...patch, ...buildCoverPatch() };
        nextFlags.cover = true;
      }
      if (selectedTargets.inlineImages) {
        patch = { ...patch, ...buildInlineImagesPatch() };
        nextFlags.inlineImages = true;
      }
      if (selectedTargets.seoLlms) {
        patch = { ...patch, ...buildSeoLlmsPatch() };
        nextFlags.seoLlms = true;
      }
      updateStudioDoc({ ...patch, generatedFlags: nextFlags });
      setBusyKey(null);
      notify(`${formatNumber(keys.length)} خروجی انتخاب‌شده با موفقیت تولید شد.`, 'success');
    }, 450);
  };

  const handleCopyLlms = async () => {
    try {
      await navigator.clipboard.writeText(llmsTxtContent);
      notify('متن فایل llms.txt در حافظه کپی شد.', 'success');
    } catch {
      notify('امکان کپی خودکار در مرورگر فراهم نشد.', 'info');
    }
  };

  const generatorCards: Array<{
    key: GenKey;
    title: string;
    desc: string;
    btnLabel: string;
    providerLabel: string;
    done: boolean;
    icon: typeof FileText;
  }> = [
    {
      key: 'article',
      title: 'تولید متن مقاله',
      desc: 'متن اصلی، پاسخ کوتاه برای هوش مصنوعی، جدول مقایسه و سؤالات متداول بر اساس پرامپت تأییدشده.',
      btnLabel: 'تولید متن مقاله',
      providerLabel: activeTextProvider,
      done: generatedFlags.article,
      icon: FileText,
    },
    {
      key: 'cover',
      title: 'ساخت تصویر شاخص',
      desc: 'تولید کاور اصلی مقاله بر اساس پرامپت تصویر شاخص و هویت بصری برند شما.',
      btnLabel: 'ساخت تصویر شاخص',
      providerLabel: activeImageProvider,
      done: generatedFlags.cover,
      icon: ImageIcon,
    },
    {
      key: 'inlineImages',
      title: 'ساخت تصاویر داخل صفحه',
      desc: `ساخت ${formatNumber(Math.max(inlinePrompts.length, 2))} تصویر آموزشی برای درج در بخش‌های میانی مقاله.`,
      btnLabel: 'ساخت تصاویر داخل صفحه',
      providerLabel: activeImageProvider,
      done: generatedFlags.inlineImages,
      icon: Images,
    },
    {
      key: 'seoLlms',
      title: 'تولید تنظیمات سئو و فایل llms.txt',
      desc: 'عنوان گوگل، توضیحات متا، داده ساختاریافته و به‌روزرسانی فایل راهنمای هوش مصنوعی.',
      btnLabel: 'تولید سئو و llms.txt',
      providerLabel: activeTextProvider,
      done: generatedFlags.seoLlms,
      icon: Settings2,
    },
  ];

  return (
    <AppShell
      title="تولید انتخابی محتوا، تصاویر و llms.txt"
      subtitle="هر خروجی را مستقل یا گروهی تولید کنید و پیش‌نمایش زنده را کنار آن ببینید"
    >
      {/* Unified Stepper */}
      <WizardStepper currentStep={4} />

      {/* Approved Prompt Summary Strip */}
      <section className="rounded-2xl border border-geo-teal/30 bg-geo-teal-soft/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="text-on-geo-teal-soft">
              {doc.promptsApproved
                ? 'پرامپت‌ها در گام قبل تأیید شده‌اند'
                : 'آماده تولید بر اساس پرامپت‌های فعلی'}
            </span>
            <span className="text-text-muted">·</span>
            <span className="text-primary">
              {doc.researchSource === 'google'
                ? 'بر اساس جست‌وجوی گوگل'
                : 'بررسی‌شده با Perplexity'}
            </span>
          </div>
          <p className="font-bold text-[15px] text-text-primary mt-0.5 truncate">{doc.title}</p>
        </div>
        <Link
          href="/clusters"
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-surface hover:border-primary text-[12px] font-bold text-text-primary whitespace-nowrap shrink-0"
        >
          <ArrowRight className="w-3.5 h-3.5" />
          <span>بازگشت به ویرایش پرامپت‌ها</span>
        </Link>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Right Column (RTL): Selective Generation Controls & Text Editor (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-5 min-w-0">
          {/* Selective Controls Card */}
          <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-[16px] text-text-primary flex items-center gap-2">
                  <Wand2 className="w-4 h-4 text-primary" />
                  <span>انتخاب خروجی‌های مورد نیاز برای تولید</span>
                </h2>
                <p className="text-[12px] text-text-secondary mt-0.5">
                  تیک هر بخش را بزنید یا دکمه تولید همان بخش را جداگانه اجرا کنید.
                </p>
              </div>
              <button
                type="button"
                onClick={runSelectedBatch}
                disabled={Boolean(busyKey)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-60 text-on-primary text-[12px] font-bold cursor-pointer whitespace-nowrap"
              >
                {busyKey === 'batch' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>تولید موارد انتخاب‌شده</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {generatorCards.map((card) => {
                const Icon = card.icon;
                const checked = selectedTargets[card.key];
                const isBusy = busyKey === card.key || (busyKey === 'batch' && checked);
                return (
                  <div
                    key={card.key}
                    className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                      card.done
                        ? 'bg-geo-teal-soft/25 border-geo-teal/35'
                        : checked
                          ? 'bg-primary-soft/20 border-primary/40'
                          : 'bg-canvas border-border'
                    }`}
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <label className="inline-flex items-center gap-2 cursor-pointer min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setSelectedTargets((prev) => ({
                                ...prev,
                                [card.key]: e.target.checked,
                              }))
                            }
                            className="accent-primary w-4 h-4 shrink-0"
                          />
                          <Icon className="w-4 h-4 text-primary shrink-0" />
                          <span className="font-bold text-[13px] text-text-primary leading-snug">
                            {card.title}
                          </span>
                        </label>
                        {card.done && (
                          <CheckCircle2 className="w-4 h-4 text-geo-teal shrink-0" />
                        )}
                      </div>
                      <p className="text-[12px] text-text-secondary leading-relaxed">
                        {card.desc}
                      </p>
                      <span className="text-[11px] text-text-muted">
                        ارائه‌دهنده: <strong className="text-text-secondary">{card.providerLabel}</strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => runGenerate(card.key)}
                      disabled={Boolean(busyKey)}
                      className="w-full py-2 px-3 rounded-xl border border-border bg-surface hover:border-primary text-[12px] font-bold text-primary inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      {isBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      <span>{card.done ? `تولید مجدد ${card.title}` : card.btnLabel}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Editable Generated Article Content */}
          <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-4">
            <h2 className="font-bold text-[15px] text-text-primary">ویرایش و تکمیل خروجی متن</h2>

            {/* Target Word Count Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {WORD_RANGE_OPTIONS.map((opt) => {
                const active = wordRange === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateStudioDoc({ targetWordRange: opt.value })}
                    className={`p-2 rounded-xl border text-right transition-colors cursor-pointer ${
                      active
                        ? 'bg-primary-soft border-primary text-primary'
                        : 'bg-canvas border-border text-text-primary hover:border-border-strong'
                    }`}
                  >
                    <p className="text-[11px] font-bold tabular-nums">{opt.label}</p>
                    <p className="text-[10px] text-text-muted mt-0.5">{opt.hint}</p>
                  </button>
                );
              })}
            </div>

            {wordRange === 'custom' && (
              <label className="flex items-center gap-2 text-[12px] text-text-secondary">
                <span>تعداد کلمه دلخواه:</span>
                <input
                  type="number"
                  min={300}
                  max={6000}
                  step={100}
                  value={doc.customWordCount || 1350}
                  onChange={(e) =>
                    updateStudioDoc({
                      customWordCount: Math.max(
                        300,
                        Math.round(parseNumericInput(e.target.value))
                      ),
                    })
                  }
                  className="w-28 px-3 py-1.5 rounded-lg border border-border bg-canvas text-[13px] font-bold tabular-nums text-text-primary focus:border-primary focus:outline-none"
                />
              </label>
            )}

            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-bold text-text-primary">عنوان مقاله</span>
              <input
                type="text"
                value={doc.title}
                onChange={(e) => updateStudioDoc({ title: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas font-bold text-[14px] text-text-primary focus:border-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-bold text-on-geo-teal-soft">
                پاسخ کوتاه برای هوش مصنوعی
              </span>
              <textarea
                rows={3}
                value={doc.directAnswer}
                onChange={(e) => updateStudioDoc({ directAnswer: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl border border-geo-teal/35 bg-geo-teal-soft/25 text-[13px] leading-relaxed text-text-primary focus:border-geo-teal focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-bold text-text-primary">
                متن اصلی مقاله (قابل ویرایش)
              </span>
              <textarea
                rows={9}
                value={doc.markdownBody}
                onChange={(e) => updateStudioDoc({ markdownBody: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] leading-7 text-text-primary focus:border-primary focus:outline-none"
              />
            </label>

            {/* Live llms.txt block */}
            <div className="rounded-2xl border border-geo-teal/35 bg-canvas p-4 flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4 text-geo-teal" />
                  <h3 className="font-bold text-[13px] text-text-primary">
                    فایل راهنمای هوش مصنوعی (llms.txt)
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setLlmsVersion((v) => v + 1);
                      notify('فایل llms.txt به‌روزرسانی شد.', 'info');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border bg-surface text-[11px] font-bold text-text-secondary hover:text-primary cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>تازه کردن</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyLlms}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-geo-teal text-on-geo-teal text-[11px] font-bold cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>کپی llms.txt</span>
                  </button>
                </div>
              </div>
              <pre
                dir="ltr"
                className="text-left text-[11px] leading-relaxed p-3 rounded-xl bg-surface border border-border overflow-x-auto text-text-primary font-mono"
              >
                {llmsTxtContent}
              </pre>
            </div>
          </section>
        </div>

        {/* Left Column (RTL): Live Preview of Cover, Inline Images, Snippet & Score (5 cols) */}
        <aside className="lg:col-span-5 flex flex-col gap-4 lg:sticky lg:top-20 min-w-0">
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

          {/* Featured Cover Preview */}
          <section className="bg-surface border border-border rounded-2xl overflow-hidden card-elevated">
            <div className="px-4 py-2.5 border-b border-border flex items-center justify-between text-[12px]">
              <span className="font-bold text-text-primary">پیش‌نمایش تصویر شاخص</span>
              <span className="text-text-muted">{generatedFlags.cover ? 'تولیدشده' : 'فعلی'}</span>
            </div>
            <SafeImage
              src={doc.coverImage}
              alt={doc.title}
              width={640}
              height={320}
              className="w-full h-44 object-cover"
            />
            <div className="p-4 flex flex-col gap-1">
              <span className="text-[11px] text-text-muted truncate" dir="ltr">
                https://{activeProject.domain}/blog/{doc.slug || 'article'}
              </span>
              <span className="text-[14px] font-bold text-primary line-clamp-1">
                {doc.metaTitle || doc.title}
              </span>
              <p className="text-[12px] text-text-secondary line-clamp-2 leading-relaxed">
                {doc.metaDescription}
              </p>
            </div>
          </section>

          {/* Generated Inline Images Grid */}
          <section className="bg-surface border border-border rounded-2xl p-4 sm:p-5 card-elevated flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-[14px] text-text-primary">
                تصاویر داخل صفحه ({formatNumber(inlineImages.length)})
              </h3>
              <button
                type="button"
                onClick={() => runGenerate('inlineImages')}
                disabled={Boolean(busyKey)}
                className="text-[11px] font-bold text-primary hover:underline cursor-pointer"
              >
                {inlineImages.length > 0 ? 'تولید مجدد' : 'ساخت تصاویر'}
              </button>
            </div>
            {inlineImages.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border-strong bg-canvas p-6 text-center text-[12px] text-text-secondary">
                هنوز تصاویر داخلی این مقاله ساخته نشده‌اند. دکمه «ساخت تصاویر داخل صفحه» را بزنید.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {inlineImages.map((img) => (
                  <div
                    key={img.id}
                    className="rounded-xl overflow-hidden border border-border bg-canvas flex flex-col"
                  >
                    <SafeImage
                      src={img.imageUrl}
                      alt={img.sectionTitle}
                      width={320}
                      height={180}
                      className="w-full h-28 object-cover"
                    />
                    <div className="p-2.5 text-[11px]">
                      <p className="font-bold text-text-primary">{img.sectionTitle}</p>
                      <p className="text-text-muted line-clamp-2 mt-0.5">{img.prompt}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>

      <WizardBottomBar
        prevHref="/clusters"
        nextHref="/publishing"
        nextLabel="ذخیره و ادامه به گام بعد"
      />
    </AppShell>
  );
}
