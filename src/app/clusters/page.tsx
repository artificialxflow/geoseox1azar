'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  FolderPlus,
  Plus,
  Pencil,
  Trash2,
  FolderOpen,
  FileEdit,
  Search,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Modal } from '@/components/shared/Modal';
import { ConfirmDeleteModal } from '@/components/shared/ConfirmDeleteModal';
import { useApp } from '@/context/AppContext';
import type {
  CoverageLevel,
  TopicFolder,
  TopicItem,
  TopicItemStatus,
  TopicItemType,
} from '@/types';
import { formatNumber, parseNumericInput } from '@/utils/format';

export default function ClustersPage() {
  const router = useRouter();
  const {
    state,
    addFolder,
    updateFolder,
    deleteFolder,
    addTopicItem,
    updateTopicItem,
    deleteTopicItem,
    loadTopicIntoStudio,
  } = useApp();

  const [search, setSearch] = useState('');
  const [coverageFilter, setCoverageFilter] = useState<'all' | CoverageLevel>('all');

  // Folder Modal
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState<TopicFolder | null>(null);
  const [deletingFolder, setDeletingFolder] = useState<TopicFolder | null>(null);
  const [folderForm, setFolderForm] = useState({
    title: '',
    parentCategory: 'لپ‌تاپ و تجهیزات دیجیتال',
    coverageLabel: 'پوشش متوسط',
    coverageLevel: 'medium' as CoverageLevel,
    keywordsCount: '6',
    pagesCount: '4',
    summary: '',
  });

  // Topic Item Modal
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [targetFolderId, setTargetFolderId] = useState<string>('');
  const [editingItem, setEditingItem] = useState<{ folderId: string; item: TopicItem } | null>(null);
  const [deletingItem, setDeletingItem] = useState<{ folderId: string; item: TopicItem } | null>(null);
  const [itemForm, setItemForm] = useState({
    title: '',
    type: 'cluster' as TopicItemType,
    status: 'needs-content' as TopicItemStatus,
    targetUrl: '',
  });

  // Single source of truth for list & empty state
  const filteredFolders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.folders.filter((f) => {
      const matchSearch =
        !q ||
        f.title.toLowerCase().includes(q) ||
        f.parentCategory.toLowerCase().includes(q) ||
        f.items.some((it) => it.title.toLowerCase().includes(q));
      const matchCoverage = coverageFilter === 'all' || f.coverageLevel === coverageFilter;
      return matchSearch && matchCoverage;
    });
  }, [state.folders, search, coverageFilter]);

  const isEmpty = filteredFolders.length === 0;

  const openAddFolder = () => {
    setEditingFolder(null);
    setFolderForm({
      title: '',
      parentCategory: 'لپ‌تاپ و تجهیزات دیجیتال',
      coverageLabel: 'نیاز به تکمیل',
      coverageLevel: 'warning',
      keywordsCount: '5',
      pagesCount: '1',
      summary: '',
    });
    setFolderModalOpen(true);
  };

  const openEditFolder = (folder: TopicFolder) => {
    setEditingFolder(folder);
    setFolderForm({
      title: folder.title,
      parentCategory: folder.parentCategory,
      coverageLabel: folder.coverageLabel,
      coverageLevel: folder.coverageLevel,
      keywordsCount: String(folder.keywordsCount),
      pagesCount: String(folder.pagesCount),
      summary: folder.summary,
    });
    setFolderModalOpen(true);
  };

  const handleSaveFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderForm.title.trim()) return;
    const payload = {
      title: folderForm.title.trim(),
      parentCategory: folderForm.parentCategory.trim() || 'دسته‌بندی اصلی',
      coverageLabel:
        folderForm.coverageLevel === 'strong'
          ? 'پوشش قوی'
          : folderForm.coverageLevel === 'medium'
            ? 'پوشش متوسط'
            : 'نیاز به تکمیل',
      coverageLevel: folderForm.coverageLevel,
      keywordsCount: Math.max(0, Math.round(parseNumericInput(folderForm.keywordsCount))),
      pagesCount: Math.max(0, Math.round(parseNumericInput(folderForm.pagesCount))),
      summary: folderForm.summary.trim() || 'خوشه موضوعی آماده برنامه‌ریزی و تولید محتوا.',
    };
    if (editingFolder) {
      updateFolder(editingFolder.id, payload);
    } else {
      addFolder(payload);
    }
    setFolderModalOpen(false);
  };

  const openAddItem = (folderId: string) => {
    setTargetFolderId(folderId);
    setEditingItem(null);
    setItemForm({
      title: '',
      type: 'cluster',
      status: 'needs-content',
      targetUrl: '',
    });
    setItemModalOpen(true);
  };

  const openEditItem = (folderId: string, item: TopicItem) => {
    setTargetFolderId(folderId);
    setEditingItem({ folderId, item });
    setItemForm({
      title: item.title,
      type: item.type,
      status: item.status,
      targetUrl: item.targetUrl || '',
    });
    setItemModalOpen(true);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemForm.title.trim()) return;
    const payload = {
      title: itemForm.title.trim(),
      type: itemForm.type,
      status: itemForm.status,
      targetUrl: itemForm.targetUrl.trim() || undefined,
    };
    if (editingItem) {
      updateTopicItem(editingItem.folderId, editingItem.item.id, payload);
    } else {
      addTopicItem(targetFolderId, payload);
    }
    setItemModalOpen(false);
  };

  const handleOpenInStudio = (folder: TopicFolder, title: string) => {
    loadTopicIntoStudio(title, `${folder.parentCategory} > ${folder.title}`);
    router.push('/studio');
  };

  return (
    <AppShell
      title="درخت موضوعی و فولدر‌بندی"
      stepText="گام ۴"
      subtitle="مدیریت پوشه‌های محتوای ستونی (Pillar) و مقالات زیرمجموعه (Cluster)"
      headerAction={
        <button
          type="button"
          onClick={openAddFolder}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[12px] font-medium cursor-pointer whitespace-nowrap"
        >
          <FolderPlus className="w-4 h-4" />
          <span>ایجاد پوشه جدید</span>
        </button>
      }
    >
      {/* Filters */}
      <section className="bg-surface border border-border rounded-2xl p-4 card-elevated flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="w-4 h-4 text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جست‌وجوی پوشه یا عنوان مقاله..."
            className="w-full pr-9 pl-3 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
          />
        </div>
        <select
          value={coverageFilter}
          onChange={(e) => setCoverageFilter(e.target.value as 'all' | CoverageLevel)}
          aria-label="فیلتر پوشش محتوا"
          className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
        >
          <option value="all">همه وضعیت‌های پوشش</option>
          <option value="strong">پوشش قوی</option>
          <option value="medium">پوشش متوسط</option>
          <option value="warning">نیاز به تکمیل</option>
        </select>
      </section>

      {isEmpty ? (
        <section className="bg-surface border border-dashed border-border-strong rounded-2xl p-8 text-center flex flex-col items-center gap-3">
          <p className="text-[14px] font-medium text-text-primary">
            هیچ پوشه یا خوشه‌ای با فیلتر انتخاب‌شده یافت نشد.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCoverageFilter('all');
            }}
            className="px-4 py-2 rounded-xl border border-border bg-canvas text-[13px] font-medium text-primary cursor-pointer"
          >
            نمایش همه پوشه‌ها
          </button>
        </section>
      ) : (
        <section className="flex flex-col gap-4">
          {filteredFolders.map((folder) => {
            const toneClass =
              folder.coverageLevel === 'strong'
                ? 'text-on-geo-teal-soft'
                : folder.coverageLevel === 'warning'
                  ? 'text-on-warning-soft'
                  : 'text-primary';

            return (
              <article
                key={folder.id}
                className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-border">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
                      <FolderOpen className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-bold text-[16px] text-text-primary">{folder.title}</h2>
                        <span className={`text-[12px] font-medium ${toneClass}`}>
                          · {folder.coverageLabel}
                        </span>
                      </div>
                      <p className="text-[12px] text-text-muted mt-0.5 tabular-nums">
                        {folder.parentCategory} · {formatNumber(folder.keywordsCount)} کلیدواژه ·{' '}
                        {formatNumber(folder.pagesCount)} صفحه
                      </p>
                      <p className="text-[13px] text-text-secondary mt-1.5 leading-relaxed">
                        {folder.summary}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openAddItem(folder.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary-soft text-on-primary-soft hover:bg-primary hover:text-on-primary text-[12px] font-medium transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>افزودن عنوان</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditFolder(folder)}
                      aria-label={`ویرایش پوشه ${folder.title}`}
                      className="p-1.5 rounded-lg border border-border bg-canvas hover:bg-surface-subtle text-text-secondary cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingFolder(folder)}
                      aria-label={`حذف پوشه ${folder.title}`}
                      className="p-1.5 rounded-lg border border-border bg-canvas hover:bg-error-soft text-text-secondary hover:text-error cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Sub Items (Pillar & Cluster) */}
                {folder.items.length === 0 ? (
                  <p className="text-[13px] text-text-muted bg-canvas rounded-xl p-4 text-center">
                    هنوز عنوانی در این پوشه ثبت نشده است.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {folder.items.map((item) => (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-xl bg-canvas border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-[13px]">
                            <span className="font-bold text-text-primary">{item.title}</span>
                            <span className="text-[11px] text-text-muted">
                              ({item.type === 'pillar' ? 'صفحه ستونی' : 'مقاله زیرمجموعه'})
                            </span>
                          </div>
                          <p className="text-[12px] text-text-secondary mt-0.5">
                            وضعیت:{' '}
                            <span
                              className={
                                item.status === 'published'
                                  ? 'text-on-geo-teal-soft font-medium'
                                  : item.status === 'needs-content'
                                    ? 'text-on-warning-soft font-medium'
                                    : 'text-text-secondary'
                              }
                            >
                              {item.status === 'published'
                                ? 'منتشرشده'
                                : item.status === 'needs-content'
                                  ? 'نیاز به تولید محتوا'
                                  : 'پیش‌نویس'}
                            </span>
                            {item.targetUrl ? ` · ${item.targetUrl}` : ''}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleOpenInStudio(folder, item.title)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-surface hover:border-primary text-[12px] font-medium text-primary cursor-pointer"
                          >
                            <FileEdit className="w-3.5 h-3.5" />
                            <span>باز کردن در استودیو</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditItem(folder.id, item)}
                            aria-label={`ویرایش ${item.title}`}
                            className="p-1.5 rounded-lg border border-border bg-surface text-text-secondary hover:text-primary cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingItem({ folderId: folder.id, item })}
                            aria-label={`حذف ${item.title}`}
                            className="p-1.5 rounded-lg border border-border bg-surface text-text-secondary hover:text-error cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* Folder Add / Edit Modal */}
      <Modal
        open={folderModalOpen}
        onClose={() => setFolderModalOpen(false)}
        title={editingFolder ? 'ویرایش پوشه موضوعی' : 'ایجاد پوشه موضوعی جدید'}
      >
        <form onSubmit={handleSaveFolder} className="flex flex-col gap-3.5">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-text-primary">نام پوشه</span>
            <input
              type="text"
              required
              autoFocus
              value={folderForm.title}
              onChange={(e) => setFolderForm({ ...folderForm, title: e.target.value })}
              placeholder="مثلاً: لپ‌تاپ مهندسی و طراحی"
              className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[14px] text-text-primary focus:border-primary focus:outline-none"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">شاخه اصلی</span>
              <input
                type="text"
                value={folderForm.parentCategory}
                onChange={(e) =>
                  setFolderForm({ ...folderForm, parentCategory: e.target.value })
                }
                className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">سطح پوشش</span>
              <select
                value={folderForm.coverageLevel}
                onChange={(e) =>
                  setFolderForm({
                    ...folderForm,
                    coverageLevel: e.target.value as CoverageLevel,
                  })
                }
                className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
              >
                <option value="strong">پوشش قوی</option>
                <option value="medium">پوشش متوسط</option>
                <option value="warning">نیاز به تکمیل</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">تعداد کلیدواژه</span>
              <input
                type="number"
                min={0}
                value={folderForm.keywordsCount}
                onChange={(e) =>
                  setFolderForm({ ...folderForm, keywordsCount: e.target.value })
                }
                className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px] tabular-nums text-text-primary focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">تعداد صفحات</span>
              <input
                type="number"
                min={0}
                value={folderForm.pagesCount}
                onChange={(e) => setFolderForm({ ...folderForm, pagesCount: e.target.value })}
                className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px] tabular-nums text-text-primary focus:border-primary focus:outline-none"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-text-primary">توضیح و هدف خوشه</span>
            <textarea
              rows={2}
              value={folderForm.summary}
              onChange={(e) => setFolderForm({ ...folderForm, summary: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
            />
          </label>
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <button
              type="button"
              onClick={() => setFolderModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-secondary cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-primary text-on-primary text-[13px] font-medium cursor-pointer"
            >
              {editingFolder ? 'ذخیره تغییرات' : 'ایجاد پوشه'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Topic Item Add / Edit Modal */}
      <Modal
        open={itemModalOpen}
        onClose={() => setItemModalOpen(false)}
        title={editingItem ? 'ویرایش عنوان خوشه' : 'افزودن عنوان جدید به پوشه'}
      >
        <form onSubmit={handleSaveItem} className="flex flex-col gap-3.5">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-text-primary">عنوان صفحه یا مقاله</span>
            <input
              type="text"
              required
              autoFocus
              value={itemForm.title}
              onChange={(e) => setItemForm({ ...itemForm, title: e.target.value })}
              placeholder="مثلاً: مقایسه کارت گرافیک لپ‌تاپ‌های گیمینگ"
              className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[14px] text-text-primary focus:border-primary focus:outline-none"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">نوع محتوا</span>
              <select
                value={itemForm.type}
                onChange={(e) =>
                  setItemForm({ ...itemForm, type: e.target.value as TopicItemType })
                }
                className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
              >
                <option value="pillar">صفحه ستونی (Pillar)</option>
                <option value="cluster">مقاله زیرمجموعه (Cluster)</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">وضعیت</span>
              <select
                value={itemForm.status}
                onChange={(e) =>
                  setItemForm({ ...itemForm, status: e.target.value as TopicItemStatus })
                }
                className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
              >
                <option value="needs-content">نیاز به تولید محتوا</option>
                <option value="draft">پیش‌نویس</option>
                <option value="published">منتشرشده</option>
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-text-primary">نشانی صفحه (اختیاری)</span>
            <input
              type="text"
              dir="ltr"
              value={itemForm.targetUrl}
              onChange={(e) => setItemForm({ ...itemForm, targetUrl: e.target.value })}
              placeholder="/blog/laptop-guide"
              className="px-3.5 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
            />
          </label>
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <button
              type="button"
              onClick={() => setItemModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-secondary cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-primary text-on-primary text-[13px] font-medium cursor-pointer"
            >
              {editingItem ? 'ذخیره تغییرات' : 'افزودن عنوان'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDeleteModal
        open={Boolean(deletingFolder)}
        onClose={() => setDeletingFolder(null)}
        onConfirm={() => deletingFolder && deleteFolder(deletingFolder.id)}
        title="تأیید حذف پوشه"
        itemLabel={deletingFolder?.title ?? ''}
        description="تمام عناوین زیرمجموعه این پوشه نیز حذف خواهند شد."
      />

      <ConfirmDeleteModal
        open={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={() =>
          deletingItem && deleteTopicItem(deletingItem.folderId, deletingItem.item.id)
        }
        title="تأیید حذف عنوان خوشه"
        itemLabel={deletingItem?.item.title ?? ''}
      />
    </AppShell>
  );
}
