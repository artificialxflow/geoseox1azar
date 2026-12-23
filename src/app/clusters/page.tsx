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
  Link2Off,
  CheckCircle2,
  Clock3,
  Layers,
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
import { formatNumber, parseNumericInput, toPersianDigits } from '@/utils/format';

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
  const [selectedFolderId, setSelectedFolderId] = useState<string>(
    () => state.folders[0]?.id ?? ''
  );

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

  const activeFolder = useMemo(
    () =>
      filteredFolders.find((f) => f.id === selectedFolderId) ?? filteredFolders[0] ?? null,
    [filteredFolders, selectedFolderId]
  );

  const missingInternalLinksTotal = useMemo(() => {
    return state.folders.reduce(
      (sum, f) => sum + f.items.filter((it) => !it.targetUrl).length,
      0
    );
  }, [state.folders]);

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

  const getStatusMeta = (status: TopicItemStatus) => {
    if (status === 'published') {
      return { label: 'منتشرشده', textClass: 'text-on-geo-teal-soft', icon: CheckCircle2 };
    }
    if (status === 'needs-content') {
      return { label: 'نیاز به محتوا', textClass: 'text-on-warning-soft', icon: Clock3 };
    }
    return { label: 'پیش‌نویس', textClass: 'text-text-secondary', icon: Layers };
  };

  return (
    <AppShell
      title="درخت موضوعی و پوشه‌بندی"
      stepText="گام ۴"
      subtitle="ساختار صفحه اصلی موضوعی و مقالات زیرمجموعه با نمایش وضعیت لینک‌های داخلی"
      headerAction={
        <button
          type="button"
          onClick={openAddFolder}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[12px] font-bold cursor-pointer whitespace-nowrap"
        >
          <FolderPlus className="w-4 h-4" />
          <span>ایجاد پوشه جدید</span>
        </button>
      }
    >
      {/* Filters & Alert Summary */}
      <section className="bg-surface border border-border rounded-2xl p-4 card-elevated flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="w-4 h-4 text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جست‌وجوی پوشه یا عنوان..."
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
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-warning-soft text-on-warning-soft text-[12px] font-bold shrink-0">
          <Link2Off className="w-4 h-4 shrink-0" />
          <span className="tabular-nums">
            {formatNumber(missingInternalLinksTotal)} موضوع بدون لینک داخلی
          </span>
        </div>
      </section>

      {filteredFolders.length === 0 ? (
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Folder Selector + Selected Detail Panel (4 cols) */}
          <aside className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-20 min-w-0">
            <section className="bg-surface border border-border rounded-2xl p-4 card-elevated flex flex-col gap-2">
              <h2 className="font-bold text-[14px] text-text-primary px-1 pb-1">
                پوشه‌های موضوعی ({formatNumber(filteredFolders.length)})
              </h2>
              {filteredFolders.map((folder) => {
                const isSelected = activeFolder?.id === folder.id;
                const noLinkCount = folder.items.filter((it) => !it.targetUrl).length;
                return (
                  <button
                    key={folder.id}
                    type="button"
                    onClick={() => setSelectedFolderId(folder.id)}
                    className={`w-full text-right p-3.5 rounded-xl border transition-colors flex flex-col gap-1 cursor-pointer ${
                      isSelected
                        ? 'bg-primary-soft/75 border-primary'
                        : 'bg-canvas border-border hover:border-border-strong'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[14px] text-text-primary truncate flex items-center gap-2">
                        <FolderOpen
                          className={`w-4 h-4 shrink-0 ${
                            isSelected ? 'text-primary' : 'text-text-secondary'
                          }`}
                        />
                        {folder.title}
                      </span>
                      <span
                        className={`text-[11px] font-bold shrink-0 ${
                          folder.coverageLevel === 'strong'
                            ? 'text-on-geo-teal-soft'
                            : folder.coverageLevel === 'warning'
                              ? 'text-on-warning-soft'
                              : 'text-primary'
                        }`}
                      >
                        {folder.coverageLabel}
                      </span>
                    </div>
                    <p className="text-[11px] text-text-secondary tabular-nums">
                      {formatNumber(folder.items.length)} عنوان
                      {noLinkCount > 0 ? ` · ${formatNumber(noLinkCount)} بدون لینک داخلی` : ' · لینک‌دهی کامل'}
                    </p>
                  </button>
                );
              })}
            </section>

            {/* Selected Folder Detail Card */}
            {activeFolder && (() => {
              const publishedCount = activeFolder.items.filter((it) => it.status === 'published').length;
              const noLinkCount = activeFolder.items.filter((it) => !it.targetUrl).length;
              const progressPct =
                activeFolder.items.length > 0
                  ? Math.round((publishedCount / activeFolder.items.length) * 100)
                  : 0;
              return (
                <section className="bg-surface border border-border rounded-2xl p-4 sm:p-5 card-elevated flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] text-text-muted">{activeFolder.parentCategory}</span>
                      <h3 className="font-bold text-[16px] text-text-primary">{activeFolder.title}</h3>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditFolder(activeFolder)}
                        title={`ویرایش پوشه ${activeFolder.title}`}
                        aria-label={`ویرایش پوشه ${activeFolder.title}`}
                        className="p-1.5 rounded-lg border border-border bg-canvas text-text-secondary hover:text-primary cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingFolder(activeFolder)}
                        title={`حذف پوشه ${activeFolder.title}`}
                        aria-label={`حذف پوشه ${activeFolder.title}`}
                        className="p-1.5 rounded-lg border border-border bg-canvas text-error hover:bg-error-soft cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-[13px] text-text-secondary leading-relaxed">
                    {activeFolder.summary}
                  </p>
                  <div className="flex flex-col gap-1.5 pt-1">
                    <div className="flex justify-between text-[12px] tabular-nums">
                      <span className="text-text-secondary">پیشرفت انتشار پوشه</span>
                      <span className="font-bold text-on-geo-teal-soft">
                        {toPersianDigits(progressPct)}٪
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-surface-subtle overflow-hidden">
                      <div
                        className="h-full rounded-full bg-geo-teal transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[12px] pt-1">
                    <div className="p-2.5 rounded-xl bg-canvas border border-border">
                      <p className="text-text-muted">کلیدواژه‌ها</p>
                      <p className="font-bold text-[15px] text-text-primary tabular-nums">
                        {formatNumber(activeFolder.keywordsCount)}
                      </p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-canvas border border-border">
                      <p className="text-text-muted">بدون لینک داخلی</p>
                      <p className="font-bold text-[15px] text-on-warning-soft tabular-nums">
                        {formatNumber(noLinkCount)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAddItem(activeFolder.id)}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[13px] font-bold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>افزودن عنوان به این پوشه</span>
                  </button>
                </section>
              );
            })()}
          </aside>

          {/* Visual RTL Tree Canvas (8 cols) */}
          <section className="lg:col-span-8 flex flex-col gap-5 min-w-0">
            {activeFolder && (() => {
              const pillarItems = activeFolder.items.filter((it) => it.type === 'pillar');
              const clusterItems = activeFolder.items.filter((it) => it.type === 'cluster');
              const rootItem = pillarItems[0] ?? null;
              const branchItems = rootItem ? [...pillarItems.slice(1), ...clusterItems] : activeFolder.items;

              return (
                <div className="bg-surface border border-border rounded-2xl p-5 sm:p-6 card-elevated flex flex-col gap-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border">
                    <div>
                      <h2 className="font-bold text-[17px] text-text-primary">
                        نقشه درختی پوشه «{activeFolder.title}»
                      </h2>
                      <p className="text-[12px] text-text-secondary mt-0.5">
                        صفحه اصلی موضوعی در بالا و مقالات زیرمجموعه متصل به آن در شاخه‌های پایین
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openAddItem(activeFolder.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary-soft text-on-primary-soft hover:bg-primary hover:text-on-primary text-[12px] font-bold transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>افزودن مقاله زیرمجموعه</span>
                    </button>
                  </div>

                  {activeFolder.items.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border-strong bg-canvas p-8 text-center text-[13px] text-text-secondary">
                      هنوز عنوانی در این پوشه ثبت نشده است. با دکمه بالا اولین صفحه اصلی موضوعی را اضافه کنید.
                    </div>
                  ) : (
                    <div className="flex flex-col">
                      {/* Root Pillar Node */}
                      {rootItem && (() => {
                        const meta = getStatusMeta(rootItem.status);
                        const StatusIcon = meta.icon;
                        return (
                          <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-l from-primary-soft via-surface to-surface border-2 border-primary flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                                <span className="text-primary">صفحه اصلی موضوعی</span>
                                <span className="text-text-muted">·</span>
                                <span className={`inline-flex items-center gap-1 ${meta.textClass}`}>
                                  <StatusIcon className="w-3.5 h-3.5" />
                                  {meta.label}
                                </span>
                                {!rootItem.targetUrl && (
                                  <>
                                    <span className="text-text-muted">·</span>
                                    <span className="text-on-warning-soft">بدون لینک داخلی</span>
                                  </>
                                )}
                              </div>
                              <h3 className="font-bold text-[16px] text-text-primary mt-1">
                                {rootItem.title}
                              </h3>
                              {rootItem.targetUrl && (
                                <p className="text-[11px] text-text-muted mt-0.5 truncate" dir="ltr">
                                  {rootItem.targetUrl}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleOpenInStudio(activeFolder, rootItem.title)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-on-primary text-[12px] font-bold cursor-pointer"
                              >
                                <FileEdit className="w-3.5 h-3.5" />
                                <span>استودیو</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditItem(activeFolder.id, rootItem)}
                                title="ویرایش"
                                aria-label={`ویرایش ${rootItem.title}`}
                                className="p-1.5 rounded-lg border border-border bg-surface text-text-secondary hover:text-primary cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setDeletingItem({ folderId: activeFolder.id, item: rootItem })
                                }
                                title="حذف"
                                aria-label={`حذف ${rootItem.title}`}
                                className="p-1.5 rounded-lg border border-border bg-surface text-error hover:bg-error-soft cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })()}

                      {/* RTL Connecting Branches for Sub-Articles */}
                      {branchItems.length > 0 && (
                        <div className="relative mr-5 sm:mr-8 pt-4 flex flex-col gap-3">
                          {/* Vertical trunk line on the right (RTL start side) */}
                          <span
                            aria-hidden="true"
                            className="absolute right-0 top-0 bottom-6 w-px bg-primary/40"
                          />
                          {branchItems.map((item) => {
                            const meta = getStatusMeta(item.status);
                            const StatusIcon = meta.icon;
                            return (
                              <div key={item.id} className="relative pr-6 sm:pr-8">
                                {/* Horizontal connector */}
                                <span
                                  aria-hidden="true"
                                  className="absolute right-0 top-1/2 w-5 sm:w-7 h-px bg-primary/40"
                                />
                                <span
                                  aria-hidden="true"
                                  className="absolute right-[-3.5px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-primary"
                                />
                                <div className="p-4 rounded-xl bg-canvas border border-border hover:border-border-strong transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                                      <span className="text-violet">
                                        {item.type === 'pillar'
                                          ? 'صفحه اصلی موضوعی'
                                          : 'مقاله زیرمجموعه'}
                                      </span>
                                      <span className="text-text-muted">·</span>
                                      <span className={`inline-flex items-center gap-1 ${meta.textClass}`}>
                                        <StatusIcon className="w-3.5 h-3.5" />
                                        {meta.label}
                                      </span>
                                      {!item.targetUrl && (
                                        <>
                                          <span className="text-text-muted">·</span>
                                          <span className="text-on-warning-soft inline-flex items-center gap-1">
                                            <Link2Off className="w-3 h-3" />
                                            بدون لینک داخلی
                                          </span>
                                        </>
                                      )}
                                    </div>
                                    <h4 className="font-bold text-[14px] text-text-primary mt-1">
                                      {item.title}
                                    </h4>
                                    {item.targetUrl && (
                                      <p className="text-[11px] text-text-muted mt-0.5 truncate" dir="ltr">
                                        {item.targetUrl}
                                      </p>
                                    )}
                                  </div>

                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => handleOpenInStudio(activeFolder, item.title)}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-surface hover:border-primary text-[12px] font-medium text-primary cursor-pointer"
                                    >
                                      <FileEdit className="w-3.5 h-3.5" />
                                      <span>باز کردن در استودیو</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => openEditItem(activeFolder.id, item)}
                                      title="ویرایش"
                                      aria-label={`ویرایش ${item.title}`}
                                      className="p-1.5 rounded-lg border border-border bg-surface text-text-secondary hover:text-primary cursor-pointer"
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setDeletingItem({ folderId: activeFolder.id, item })
                                      }
                                      title="حذف"
                                      aria-label={`حذف ${item.title}`}
                                      className="p-1.5 rounded-lg border border-border bg-surface text-error hover:bg-error-soft cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}
          </section>
        </div>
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
            <span className="text-[12px] font-medium text-text-primary">توضیح و هدف پوشه</span>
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
        title={editingItem ? 'ویرایش عنوان موضوعی' : 'افزودن عنوان جدید به پوشه'}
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
                <option value="pillar">صفحه اصلی موضوعی</option>
                <option value="cluster">مقاله زیرمجموعه</option>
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
        title="تأیید حذف عنوان موضوعی"
        itemLabel={deletingItem?.item.title ?? ''}
      />
    </AppShell>
  );
}
