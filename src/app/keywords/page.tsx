'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  ArrowLeft,
  Upload,
  Sparkles,
  ListPlus,
  Check,
  Loader2,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Modal } from '@/components/shared/Modal';
import { ConfirmDeleteModal } from '@/components/shared/ConfirmDeleteModal';
import { useApp } from '@/context/AppContext';
import type { KeywordIntent, KeywordItem, KeywordSource, KeywordStatus } from '@/types';
import { difficultyMeta, formatNumber, parseNumericInput, toPersianDigits } from '@/utils/format';

interface KeywordFormState {
  keyword: string;
  volume: string;
  difficulty: string;
  intent: KeywordIntent;
  category: string;
  status: KeywordStatus;
  source: KeywordSource;
}

const EMPTY_FORM: KeywordFormState = {
  keyword: '',
  volume: '2500',
  difficulty: '35',
  intent: 'تجاری',
  category: 'لپ‌تاپ > راهنمای خرید',
  status: 'در انتظار تحلیل',
  source: 'manual',
};

type AddMenuTab = 'csv' | 'ai' | 'preset';

const PRESET_PACKS: Array<{
  title: string;
  desc: string;
  items: Array<Omit<KeywordItem, 'id'>>;
}> = [
  {
    title: 'بسته آماده لپ‌تاپ دانشجویی',
    desc: 'عبارات پرتقاضا برای مقایسه و خرید',
    items: [
      { keyword: 'لپ‌تاپ سبک برای دانشگاه زیر ۴۰ میلیون', volume: 3900, difficulty: 29, intent: 'تجاری', category: 'لپ‌تاپ > دانشجویی', status: 'نیاز به محتوا', selected: false, source: 'google' },
      { keyword: 'مقایسه رم ۱۶ و ۳۲ گیگابایت در لپ‌تاپ', volume: 2800, difficulty: 24, intent: 'اطلاعاتی', category: 'راهنمای خرید > سخت‌افزار', status: 'در انتظار تحلیل', selected: false, source: 'google' },
      { keyword: 'بهترین لپ‌تاپ ایسوس برای کارهای دانشجویی', volume: 4600, difficulty: 36, intent: 'تجاری', category: 'لپ‌تاپ > ایسوس', status: 'در انتظار تحلیل', selected: false, source: 'google' },
    ],
  },
  {
    title: 'بسته آماده فروشگاه آنلاین',
    desc: 'عبارات تبدیل‌محور و خرید مستقیم',
    items: [
      { keyword: 'خرید قسطی لپ‌تاپ با گارانتی معتبر', volume: 6100, difficulty: 42, intent: 'تراکنشی', category: 'فروش > شرایط خرید', status: 'نیاز به محتوا', selected: false, source: 'google' },
      { keyword: 'تفاوت لپ‌تاپ گیمینگ و مهندسی چیست', volume: 3200, difficulty: 27, intent: 'اطلاعاتی', category: 'راهنمای خرید > مقایسه', status: 'در انتظار تحلیل', selected: false, source: 'google' },
    ],
  },
  {
    title: 'بسته آماده لوازم جانبی',
    desc: 'پیشنهاد برای لینک‌سازی داخلی محصولات',
    items: [
      { keyword: 'راهنمای خرید کوله‌پشتی ضدآب لپ‌تاپ', volume: 2450, difficulty: 21, intent: 'تجاری', category: 'لوازم جانبی > کیف و کوله', status: 'در انتظار تحلیل', selected: false, source: 'google' },
      { keyword: 'بهترین کول‌پد برای لپ‌تاپ گیمینگ', volume: 1950, difficulty: 23, intent: 'تجاری', category: 'لوازم جانبی > خنک‌کننده', status: 'در انتظار تحلیل', selected: false, source: 'google' },
    ],
  },
];

function generateAiKeywordIdeas(prompt: string): Array<Omit<KeywordItem, 'id'>> {
  const topic = prompt.trim() || 'لپ‌تاپ دانشجویی';
  return [
    {
      keyword: `راهنمای کامل خرید ${topic} در سال ۱۴۰۵`,
      volume: 5400,
      difficulty: 34,
      intent: 'اطلاعاتی',
      category: `ایده هوش مصنوعی > ${topic}`,
      status: 'نیاز به محتوا',
      selected: false,
      source: 'ai',
    },
    {
      keyword: `مقایسه بهترین مدل‌های ${topic} بر اساس بودجه`,
      volume: 4100,
      difficulty: 31,
      intent: 'تجاری',
      category: `ایده هوش مصنوعی > ${topic}`,
      status: 'در انتظار تحلیل',
      selected: false,
      source: 'ai',
    },
    {
      keyword: `قیمت روز و شرایط گارانتی ${topic}`,
      volume: 3300,
      difficulty: 28,
      intent: 'تراکنشی',
      category: `ایده هوش مصنوعی > ${topic}`,
      status: 'در انتظار تحلیل',
      selected: false,
      source: 'ai',
    },
    {
      keyword: `نکات مهم پیش از انتخاب ${topic} برای مبتدیان`,
      volume: 2250,
      difficulty: 19,
      intent: 'اطلاعاتی',
      category: `ایده هوش مصنوعی > ${topic}`,
      status: 'در انتظار تحلیل',
      selected: false,
      source: 'ai',
    },
  ];
}

export default function KeywordsPage() {
  const {
    state,
    addKeyword,
    addKeywordsBulk,
    updateKeyword,
    deleteKeyword,
    toggleKeywordSelect,
    syncSearchConsole,
    notify,
  } = useApp();

  const [addTab, setAddTab] = useState<AddMenuTab>('csv');
  const [search, setSearch] = useState('');
  const [intentFilter, setIntentFilter] = useState<'all' | KeywordIntent>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<KeywordItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<KeywordItem | null>(null);
  const [form, setForm] = useState<KeywordFormState>(EMPTY_FORM);

  // CSV upload state
  const [csvFileName, setCsvFileName] = useState('');
  const [csvParsed, setCsvParsed] = useState<Array<Omit<KeywordItem, 'id'>>>([]);

  // AI prompt state
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<Array<Omit<KeywordItem, 'id'>>>([]);

  const filteredKeywords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.keywords.filter((kw) => {
      const matchSearch =
        !q ||
        kw.keyword.toLowerCase().includes(q) ||
        kw.category.toLowerCase().includes(q);
      const matchIntent = intentFilter === 'all' || kw.intent === intentFilter;
      return matchSearch && matchIntent;
    });
  }, [state.keywords, search, intentFilter]);

  const isEmpty = filteredKeywords.length === 0;

  const openAddModal = () => {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (item: KeywordItem) => {
    setEditingItem(item);
    setForm({
      keyword: item.keyword,
      volume: String(item.volume),
      difficulty: String(item.difficulty),
      intent: item.intent,
      category: item.category,
      status: item.status,
      source: item.source,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.keyword.trim()) return;
    const payload = {
      keyword: form.keyword.trim(),
      volume: Math.max(0, Math.round(parseNumericInput(form.volume))),
      difficulty: Math.min(100, Math.max(0, Math.round(parseNumericInput(form.difficulty)))),
      intent: form.intent,
      category: form.category.trim() || 'عمومی',
      status: form.status,
      source: form.source,
      selected: editingItem?.selected ?? false,
    };
    if (editingItem) {
      updateKeyword(editingItem.id, payload);
    } else {
      addKeyword(payload);
    }
    setModalOpen(false);
  };

  const handleCsvUpload = (file: File | undefined) => {
    if (!file) return;
    setCsvFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      const rows: Array<Omit<KeywordItem, 'id'>> = [];
      for (const line of lines.slice(0, 30)) {
        const cols = line.split(/[,;\t]/).map((c) => c.replace(/^"|"$/g, '').trim());
        const query = cols[0];
        if (!query || /query|top queries|کلیدواژه|عبارت/i.test(query)) continue;
        const clicks = Number(cols[1]) || 0;
        const impressions = Number(cols[2]) || Math.max(400, clicks * 12);
        rows.push({
          keyword: query,
          volume: Math.round(impressions) || 1200,
          difficulty: 30,
          intent: 'اطلاعاتی',
          category: 'خروجی سرچ کنسول (CSV)',
          status: 'در انتظار تحلیل',
          selected: false,
          source: 'gsc',
        });
      }
      if (rows.length === 0) {
        notify('عبارت معتبری در فایل پیدا نشد؛ از فرمت CSV استاندارد استفاده کنید.', 'warning');
      } else {
        setCsvParsed(rows);
        notify(`${rows.length} عبارت از فایل خوانده شد و آماده افزودن است.`);
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleGenerateAi = () => {
    if (!aiPrompt.trim()) {
      notify('لطفاً موضوع یا نیاز خود را در کادر بالا بنویسید.', 'warning');
      return;
    }
    setAiLoading(true);
    window.setTimeout(() => {
      setAiSuggestions(generateAiKeywordIdeas(aiPrompt));
      setAiLoading(false);
    }, 300);
  };

  return (
    <AppShell
      title="کلیدواژه‌ها و سرچ کنسول گوگل"
      stepText="گام ۳"
      subtitle={`آخرین همگام‌سازی: ${state.lastSyncTime}`}
      headerAction={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={syncSearchConsole}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[12px] font-medium text-text-primary cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-4 h-4 text-geo-teal" />
            <span>همگام‌سازی</span>
          </button>
          <Link
            href="/clusters"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[12px] font-bold whitespace-nowrap"
          >
            <span>گام ۴: درخت موضوعی</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
      }
    >
      {/* Unified Add Keywords Menu */}
      <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-[17px] text-text-primary">
              افزودن کلیدواژه به یک روش ساده
            </h2>
            <p className="text-[12px] text-text-secondary mt-0.5">
              یکی از سه روش زیر را انتخاب کنید تا کلیدواژه‌ها مستقیم به لیست اضافه شوند.
            </p>
          </div>
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5 p-1.5 bg-canvas border border-border rounded-2xl"
          role="tablist"
          aria-label="روش‌های افزودن کلیدواژه"
        >
          {[
            { id: 'csv' as const, label: 'ورود فایل سرچ کنسول گوگل', icon: Upload },
            { id: 'ai' as const, label: 'درخواست ایده از هوش مصنوعی', icon: Sparkles },
            { id: 'preset' as const, label: 'لیست آماده و افزودن دستی', icon: ListPlus },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = addTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setAddTab(tab.id)}
                className={`flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-[12px] sm:text-[13px] font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Search Console CSV Import + 3-Step Guide */}
        {addTab === 'csv' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-6 p-4 rounded-2xl bg-canvas border border-border flex flex-col gap-2.5">
              <h3 className="font-bold text-[14px] text-text-primary">
                چطور از سرچ کنسول خروجی CSV/اکسل بگیرید و اینجا آپلود کنید؟
              </h3>
              <ol className="flex flex-col gap-2 text-[13px] text-text-secondary leading-relaxed list-decimal list-inside">
                <li>وارد سرچ کنسول گوگل شوید و به بخش «Performance» بروید.</li>
                <li>بازه ۳ ماه اخیر را انتخاب کنید و روی دکمه «Export» در بالا کلیک کنید.</li>
                <li>فایل CSV دانلودشده را در کادر روبه‌رو آپلود نمایید.</li>
              </ol>
            </div>

            <div className="lg:col-span-6 p-4 rounded-2xl border border-dashed border-primary/50 bg-primary-soft/35 flex flex-col items-center justify-center text-center gap-3">
              <Upload className="w-7 h-7 text-primary" />
              <div>
                <p className="font-bold text-[14px] text-text-primary">
                  {csvFileName ? `فایل انتخاب‌شده: ${csvFileName}` : 'آپلود فایل خروجی سرچ کنسول (.csv)'}
                </p>
                <p className="text-[12px] text-text-secondary mt-0.5">
                  پردازش کاملاً روی مرورگر شما انجام می‌شود و فایلی به سرور ارسال نمی‌شود.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <label className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[12px] font-bold cursor-pointer">
                  انتخاب فایل CSV
                  <input
                    type="file"
                    accept=".csv,.txt"
                    className="hidden"
                    onChange={(e) => handleCsvUpload(e.target.files?.[0])}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setCsvFileName('نمونه-سرچ-کنسول.csv');
                    setCsvParsed([
                      { keyword: 'خرید لپ‌تاپ دانشجویی زیر ۴۵ میلیون', volume: 7800, difficulty: 33, intent: 'تجاری', category: 'نمونه سرچ کنسول', status: 'در انتظار تحلیل', selected: false, source: 'gsc' },
                      { keyword: 'بهترین لپ‌تاپ برنامه‌نویسی ۱۴۰۵', volume: 5100, difficulty: 29, intent: 'اطلاعاتی', category: 'نمونه سرچ کنسول', status: 'نیاز به محتوا', selected: false, source: 'gsc' },
                    ]);
                  }}
                  className="px-3.5 py-2 rounded-xl border border-border bg-surface text-[12px] font-medium text-text-primary hover:border-primary cursor-pointer"
                >
                  بارگذاری فایل نمونه
                </button>
              </div>
            </div>

            {csvParsed.length > 0 && (
              <div className="lg:col-span-12 p-4 rounded-2xl bg-geo-teal-soft/50 border border-geo-teal/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-[13px] text-text-primary">
                  <strong className="tabular-nums">{formatNumber(csvParsed.length)}</strong> عبارت
                  آماده افزودن است ({csvParsed.slice(0, 2).map((c) => c.keyword).join(' · ')}...).
                </p>
                <button
                  type="button"
                  onClick={() => {
                    addKeywordsBulk(csvParsed);
                    setCsvParsed([]);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-geo-teal text-on-geo-teal text-[12px] font-bold shrink-0 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>افزودن همه به فهرست</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: AI Prompt Ideas */}
        {addTab === 'ai' && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleGenerateAi();
                  }
                }}
                placeholder="موضوع یا نیازتان را بنویسید؛ مثلاً: لپ‌تاپ مهندسی برای دانشجویان معماری"
                className="flex-1 px-4 py-3 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
              />
              <button
                type="button"
                disabled={aiLoading}
                onClick={handleGenerateAi}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[13px] font-bold whitespace-nowrap cursor-pointer disabled:opacity-70"
              >
                {aiLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>دریافت پیشنهادهای هوشمند</span>
              </button>
            </div>

            {aiSuggestions.length > 0 && (
              <div className="rounded-2xl bg-canvas border border-border p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-[13px] text-text-primary">
                    کلیدواژه‌های پیشنهادی آماده افزودن ({formatNumber(aiSuggestions.length)})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      addKeywordsBulk(aiSuggestions);
                      setAiSuggestions([]);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-geo-teal text-on-geo-teal text-[12px] font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>افزودن همه پیشنهادها</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {aiSuggestions.map((sug) => (
                    <div
                      key={sug.keyword}
                      className="p-3 rounded-xl bg-surface border border-border flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[13px] text-text-primary truncate">{sug.keyword}</p>
                        <p className="text-[11px] text-text-muted tabular-nums">
                          حجم تخمینی: {formatNumber(sug.volume)} · {sug.intent}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          addKeyword(sug);
                          setAiSuggestions((prev) => prev.filter((x) => x.keyword !== sug.keyword));
                        }}
                        className="px-2.5 py-1 rounded-lg bg-primary-soft text-on-primary-soft text-[11px] font-bold shrink-0 cursor-pointer"
                      >
                        + افزودن
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Preset Packs + Manual Add */}
        {addTab === 'preset' && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {PRESET_PACKS.map((pack) => (
                <div
                  key={pack.title}
                  className="p-4 rounded-2xl bg-canvas border border-border flex flex-col justify-between gap-3"
                >
                  <div>
                    <h3 className="font-bold text-[14px] text-text-primary">{pack.title}</h3>
                    <p className="text-[12px] text-text-secondary mt-1">{pack.desc}</p>
                    <p className="text-[11px] text-text-muted mt-1.5 tabular-nums">
                      شامل {formatNumber(pack.items.length)} کلیدواژه منتخب
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addKeywordsBulk(pack.items)}
                    className="w-full py-2 rounded-xl bg-primary-soft text-on-primary-soft hover:bg-primary hover:text-on-primary text-[12px] font-bold transition-colors cursor-pointer"
                  >
                    + افزودن این بسته
                  </button>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border">
              <p className="text-[13px] text-text-secondary">
                می‌خواهید یک عبارت خاص با حجم و سختی دلخواه وارد کنید؟
              </p>
              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[13px] font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن دستی کلیدواژه</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Search Console Opportunities */}
      <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-[16px] text-text-primary">
              فرصت‌های پیشنهادی سرچ کنسول گوگل
            </h2>
            <p className="text-[12px] text-text-secondary mt-0.5">
              عباراتی که بیشترین نمایش را دارند و برای تبدیل‌شدن به مقاله جدید مناسب هستند.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {state.gscOpportunities.map((op) => (
            <div
              key={op.id}
              className="p-4 rounded-xl bg-canvas border border-border flex flex-col justify-between gap-3"
            >
              <div>
                <p className="font-bold text-[14px] text-text-primary">{op.query}</p>
                <p className="text-[12px] text-text-secondary mt-1.5 tabular-nums">
                  نمایش: {formatNumber(op.impressions)} · کلیک: {formatNumber(op.clicks)} · جایگاه:{' '}
                  {toPersianDigits(op.avgPosition)}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-border">
                <span
                  className={`text-[12px] font-medium ${
                    op.suggestionLevel === 'violet' ? 'text-violet' : 'text-on-geo-teal-soft'
                  }`}
                >
                  {op.suggestion}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    addKeyword({
                      keyword: op.query,
                      volume: op.impressions,
                      difficulty: 32,
                      intent: 'اطلاعاتی',
                      category: 'پیشنهاد سرچ کنسول',
                      status: 'در انتظار تحلیل',
                      source: 'gsc',
                      selected: false,
                    })
                  }
                  className="text-[12px] font-bold text-primary hover:underline cursor-pointer"
                >
                  + افزودن
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Keywords CRUD Table */}
      <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-bold text-[16px] text-text-primary">
            فهرست کلیدواژه‌ها ({formatNumber(filteredKeywords.length)} مورد)
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-4 h-4 text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="جست‌وجوی کلیدواژه یا دسته..."
                className="w-full sm:w-60 pr-9 pl-3 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
              />
            </div>

            <select
              value={intentFilter}
              onChange={(e) => setIntentFilter(e.target.value as 'all' | KeywordIntent)}
              aria-label="فیلتر هدف جست‌وجو"
              className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
            >
              <option value="all">همه اهداف جست‌وجو</option>
              <option value="اطلاعاتی">اطلاعاتی</option>
              <option value="تجاری">تجاری</option>
              <option value="تراکنشی">تراکنشی</option>
            </select>
          </div>
        </div>

        {isEmpty ? (
          <div className="rounded-xl border border-dashed border-border-strong bg-canvas p-8 text-center flex flex-col items-center gap-3">
            <p className="text-[14px] font-medium text-text-primary">
              هیچ کلیدواژه‌ای با این فیلتر یافت نشد.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setIntentFilter('all');
              }}
              className="px-4 py-2 rounded-xl border border-border bg-surface text-[13px] font-medium text-primary cursor-pointer"
            >
              پاک‌کردن فیلترها
            </button>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-right border-collapse">
                <thead className="bg-canvas border-b border-border text-[12px] text-text-secondary">
                  <tr>
                    <th className="px-4 py-3 font-medium">انتخاب</th>
                    <th className="px-4 py-3 font-medium">کلیدواژه</th>
                    <th className="px-4 py-3 font-medium">حجم جست‌وجو</th>
                    <th className="px-4 py-3 font-medium">سختی</th>
                    <th className="px-4 py-3 font-medium">هدف</th>
                    <th className="px-4 py-3 font-medium">وضعیت</th>
                    <th className="px-4 py-3 font-medium text-left">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-surface text-[13px]">
                  {filteredKeywords.map((kw) => {
                    const diff = difficultyMeta(kw.difficulty);
                    return (
                      <tr key={kw.id} className="hover:bg-canvas/60 transition-colors">
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={kw.selected}
                            onChange={() => toggleKeywordSelect(kw.id)}
                            aria-label={`انتخاب ${kw.keyword}`}
                            className="w-4 h-4 accent-primary cursor-pointer"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-text-primary">{kw.keyword}</p>
                          <p className="text-[11px] text-text-muted mt-0.5">{kw.category}</p>
                        </td>
                        <td className="px-4 py-3 tabular-nums text-text-primary">
                          {formatNumber(kw.volume)}
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          <span
                            className={
                              diff.tone === 'teal'
                                ? 'text-on-geo-teal-soft'
                                : diff.tone === 'error'
                                  ? 'text-error'
                                  : 'text-on-warning-soft'
                            }
                          >
                            {diff.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-text-secondary">{kw.intent}</td>
                        <td className="px-4 py-3 text-text-primary">{kw.status}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(kw)}
                              aria-label={`ویرایش ${kw.keyword}`}
                              className="p-1.5 rounded-lg border border-border bg-canvas hover:bg-surface-subtle text-text-secondary hover:text-primary cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingItem(kw)}
                              aria-label={`حذف ${kw.keyword}`}
                              className="p-1.5 rounded-lg border border-border bg-canvas hover:bg-error-soft text-text-secondary hover:text-error cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 gap-3 md:hidden">
              {filteredKeywords.map((kw) => {
                const diff = difficultyMeta(kw.difficulty);
                return (
                  <div
                    key={kw.id}
                    className="p-4 rounded-xl bg-canvas border border-border flex flex-col gap-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-[14px] text-text-primary">{kw.keyword}</p>
                        <p className="text-[12px] text-text-muted mt-0.5">{kw.category}</p>
                      </div>
                      <span className="text-[12px] text-text-secondary shrink-0">{kw.intent}</span>
                    </div>
                    <p className="text-[12px] text-text-secondary tabular-nums">
                      حجم: {formatNumber(kw.volume)} · سختی: {diff.label} · {kw.status}
                    </p>
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                      <button
                        type="button"
                        onClick={() => openEditModal(kw)}
                        className="px-3 py-1.5 rounded-lg border border-border bg-surface text-[12px] font-medium text-text-primary cursor-pointer"
                      >
                        ویرایش
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingItem(kw)}
                        className="px-3 py-1.5 rounded-lg bg-error-soft text-[12px] font-medium text-error cursor-pointer"
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'ویرایش کلیدواژه' : 'افزودن دستی کلیدواژه جدید'}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-text-primary">عبارت کلیدواژه</span>
            <input
              type="text"
              required
              autoFocus
              value={form.keyword}
              onChange={(e) => setForm({ ...form, keyword: e.target.value })}
              placeholder="مثلاً: خرید لپ‌تاپ مهندسی"
              className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[14px] text-text-primary focus:border-primary focus:outline-none"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">حجم جست‌وجوی ماهانه</span>
              <input
                type="number"
                min={0}
                value={form.volume}
                onChange={(e) => setForm({ ...form, volume: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-border bg-canvas text-[13px] tabular-nums text-text-primary focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">سختی رقابت (۰ تا ۱۰۰)</span>
              <input
                type="number"
                min={0}
                max={100}
                value={form.difficulty}
                onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-border bg-canvas text-[13px] tabular-nums text-text-primary focus:border-primary focus:outline-none"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">هدف جست‌وجو</span>
              <select
                value={form.intent}
                onChange={(e) => setForm({ ...form, intent: e.target.value as KeywordIntent })}
                className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
              >
                <option value="اطلاعاتی">اطلاعاتی</option>
                <option value="تجاری">تجاری</option>
                <option value="تراکنشی">تراکنشی</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">وضعیت</span>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as KeywordStatus })}
                className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
              >
                <option value="در انتظار تحلیل">در انتظار تحلیل</option>
                <option value="خوشه‌بندی‌شده">خوشه‌بندی‌شده</option>
                <option value="نیاز به محتوا">نیاز به محتوا</option>
                <option value="تولیدشده">تولیدشده</option>
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-text-primary">دسته‌بندی / پوشه</span>
            <input
              type="text"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
            />
          </label>
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-secondary cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[13px] font-medium cursor-pointer"
            >
              {editingItem ? 'ذخیره تغییرات' : 'افزودن کلیدواژه'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDeleteModal
        open={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={() => deletingItem && deleteKeyword(deletingItem.id)}
        itemLabel={deletingItem?.keyword ?? ''}
      />
    </AppShell>
  );
}
