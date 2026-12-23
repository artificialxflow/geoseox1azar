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

export default function KeywordsPage() {
  const {
    state,
    addKeyword,
    updateKeyword,
    deleteKeyword,
    toggleKeywordSelect,
    syncSearchConsole,
  } = useApp();

  const [search, setSearch] = useState('');
  const [intentFilter, setIntentFilter] = useState<'all' | KeywordIntent>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<KeywordItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<KeywordItem | null>(null);
  const [form, setForm] = useState<KeywordFormState>(EMPTY_FORM);

  // Single source of truth for rows and empty state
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
            <span>همگام‌سازی GSC</span>
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[12px] font-medium cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>افزودن کلیدواژه</span>
          </button>
        </div>
      }
    >
      {/* Google Search Console Opportunities */}
      <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-[16px] text-text-primary">
              فرصت‌های سرچ کنسول گوگل (Google Search Console)
            </h2>
            <p className="text-[12px] text-text-secondary mt-0.5">
              عباراتی که بیشترین نمایش را دارند و برای تبدیل‌شدن به مقاله جدید مناسب هستند.
            </p>
          </div>
          <Link
            href="/clusters"
            className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline"
          >
            <span>رفتن به گام ۴: درخت موضوعی</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </Link>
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
                  className="text-[12px] font-medium text-primary hover:underline cursor-pointer"
                >
                  + افزودن به لیست
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Keywords CRUD Table */}
      <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-[16px] text-text-primary">
              فهرست کلیدواژه‌ها ({formatNumber(filteredKeywords.length)} مورد)
            </h2>
          </div>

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
            {/* Desktop / Tablet Table */}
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

            {/* Mobile Cards */}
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

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'ویرایش کلیدواژه' : 'افزودن کلیدواژه جدید'}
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
