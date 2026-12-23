'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  FolderPlus,
  Plus,
  Pencil,
  Trash2,
  FolderOpen,
  Search,
  Link2Off,
  CheckCircle2,
  Clock3,
  Layers,
  Sparkles,
  ImagePlus,
  Loader2,
  Globe,
  FileText,
  Image as ImageIcon,
  Settings2,
  CheckCheck,
  Wand2,
  Network,
  Save,
  ArrowLeft,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Modal } from '@/components/shared/Modal';
import { ConfirmDeleteModal } from '@/components/shared/ConfirmDeleteModal';
import { SafeImage } from '@/components/shared/SafeImage';
import { WizardStepper, WizardBottomBar } from '@/components/shared/WizardNav';
import { useApp } from '@/context/AppContext';
import type {
  CoverageLevel,
  ResearchSource,
  TopicFolder,
  TopicItem,
  TopicItemStatus,
  TopicItemType,
  TopicPromptPack,
} from '@/types';
import { formatNumber, parseNumericInput, toPersianDigits } from '@/utils/format';
import { generateEditorialCoverDataUrl } from '@/utils/aiCover';

function makeDefaultPromptPack(
  title: string,
  folderTitle: string,
  brandName: string,
  source: ResearchSource
): TopicPromptPack {
  const sourceLabel = source === 'perplexity' ? 'Perplexity' : 'جست‌وجوی گوگل';
  const cleanSlug =
    title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-') || `article-${Date.now().toString().slice(-4)}`;

  return {
    articlePrompt: `یک مقاله تخصصی و فارسی درباره «${title}» در پوشه «${folderTitle}» برای برند ${brandName} بنویس. بر اساس داده‌های بررسی‌شده با ${sourceLabel}، با یک پاسخ کوتاه ۳ جمله‌ای برای هوش مصنوعی شروع کن، تیترهای کاربردی بساز، جدول مقایسه و سؤالات متداول واقعی کاربران را اضافه کن.`,
    featuredImagePrompt: `تصویر شاخص مدرن و تمیز برای مقاله «${title}»؛ فضای روشن اداری و دیجیتال با رنگ‌بندی آبی و فیروزه‌ای برند ${brandName}، بدون متن شلوغ روی تصویر.`,
    inlineImagePrompts: [
      `اینفوگرافیک مقایسه معیارهای اصلی در موضوع «${title}» با ساختار ساده و خوانا`,
      `نمودار تصویری چک‌لیست انتخاب نهایی برای خریدار ایرانی درباره «${title}»`,
    ],
    metaTitle: `${title} | راهنمای تخصصی ${brandName}`,
    metaDescription: `بررسی کامل «${title}» همراه با جدول مقایسه، نکات خرید واقعی و پاسخ به سؤالات پرتکرار کاربران در ${brandName}.`,
    slug: cleanSlug,
    directAnswer: `برای انتخاب درست در موضوع «${title}»، ابتدا نیاز واقعی خود، بودجه و دوام طولانی‌مدت را بررسی کنید و سپس گزینه‌ها را بر اساس معیارهای جدول مقایسه و گارانتی معتبر در ${brandName} بسنجید.`,
    schemaEnabled: true,
    approved: false,
    updatedAtText: 'پیشنهاد اولیه آماده بررسی',
  };
}

function getSourceLabel(source?: ResearchSource): string {
  return source === 'google' ? 'بر اساس جست‌وجوی گوگل' : 'بررسی‌شده با Perplexity';
}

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
    addSuggestedFolders,
    loadTopicIntoStudio,
    notify,
  } = useApp();

  const activeProject = state.projects[state.activeProjectId];
  const brandBook = state.brandBooks[state.activeProjectId];
  const defaultSource: ResearchSource =
    state.aiSettings.defaultSearchEngine === 'google_search' ? 'google' : 'perplexity';

  const [search, setSearch] = useState('');
  const [coverageFilter, setCoverageFilter] = useState<'all' | CoverageLevel>('all');
  const [selectedFolderId, setSelectedFolderId] = useState<string>(
    () => state.folders[0]?.id ?? ''
  );
  const [selectedItemId, setSelectedItemId] = useState<string>(
    () => state.folders[0]?.items[0]?.id ?? ''
  );
  const [suggestingTree, setSuggestingTree] = useState(false);
  const [newInlinePrompt, setNewInlinePrompt] = useState('');

  // Editable prompt pack state for currently selected article
  const [promptDraft, setPromptDraft] = useState<TopicPromptPack>(() => {
    const f = state.folders[0];
    const it = f?.items[0];
    if (it?.promptPack) return it.promptPack;
    return makeDefaultPromptPack(
      it?.title ?? activeProject.name,
      f?.title ?? 'خوشه اصلی',
      brandBook.siteName || activeProject.name,
      it?.researchSource ?? defaultSource
    );
  });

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
    researchSource: defaultSource as ResearchSource,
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
    () => filteredFolders.find((f) => f.id === selectedFolderId) ?? filteredFolders[0] ?? null,
    [filteredFolders, selectedFolderId]
  );

  const activeItem = useMemo(() => {
    if (!activeFolder) return null;
    return activeFolder.items.find((it) => it.id === selectedItemId) ?? activeFolder.items[0] ?? null;
  }, [activeFolder, selectedItemId]);

  const selectedKeywordsCount = useMemo(
    () => state.keywords.filter((k) => k.selected).length,
    [state.keywords]
  );

  const missingInternalLinksTotal = useMemo(() => {
    return state.folders.reduce(
      (sum, f) => sum + f.items.filter((it) => !it.targetUrl).length,
      0
    );
  }, [state.folders]);

  const totalArticles = useMemo(
    () => state.folders.reduce((sum, f) => sum + f.items.length, 0),
    [state.folders]
  );

  // Sync draft when selection changes
  useEffect(() => {
    if (!activeFolder || !activeItem) return;
    if (activeItem.promptPack) {
      setPromptDraft(activeItem.promptPack);
    } else {
      setPromptDraft(
        makeDefaultPromptPack(
          activeItem.title,
          activeFolder.title,
          brandBook.siteName || activeProject.name,
          activeItem.researchSource ?? activeFolder.researchSource ?? defaultSource
        )
      );
    }
  }, [
    activeFolder?.id,
    activeItem?.id,
    brandBook.siteName,
    activeProject.name,
    defaultSource,
  ]);

  const handleSelectArticle = (folderId: string, itemId: string) => {
    setSelectedFolderId(folderId);
    setSelectedItemId(itemId);
  };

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
      summary: folderForm.summary.trim() || 'خوشه موضوعی آماده برنامه‌ریزی و بررسی پرامپت.',
      researchSource: defaultSource,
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
      researchSource: defaultSource,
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
      researchSource: item.researchSource ?? defaultSource,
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
      researchSource: itemForm.researchSource,
    };
    if (editingItem) {
      updateTopicItem(editingItem.folderId, editingItem.item.id, payload);
    } else {
      addTopicItem(targetFolderId, payload);
    }
    setItemModalOpen(false);
  };

  const handleGenerateFolderCover = (folder: TopicFolder) => {
    const coverImage = generateEditorialCoverDataUrl(folder.title, folder.parentCategory);
    updateFolder(folder.id, { coverImage });
  };

  const handleSavePromptDraft = () => {
    if (!activeFolder || !activeItem) return;
    updateTopicItem(activeFolder.id, activeItem.id, {
      promptPack: {
        ...promptDraft,
        updatedAtText: 'همین لحظه ذخیره شد',
      },
    });
  };

  const handleImproveWithAi = (
    section: 'article' | 'featuredImage' | 'inlineImages' | 'seo'
  ) => {
    if (!activeFolder || !activeItem) return;
    const brandName = brandBook.siteName || activeProject.name;
    const tone = brandBook.tone || 'تخصصی، ساده و قابل اعتماد';
    const engineLabel =
      state.aiSettings.defaultSearchEngine === 'google_search'
        ? 'جست‌وجوی گوگل'
        : 'Perplexity';

    if (section === 'article') {
      setPromptDraft((prev) => ({
        ...prev,
        articlePrompt: `${prev.articlePrompt}\n\n[بهبود هوشمند با ${engineLabel}]: لحن مقاله «${tone}» باشد. حتماً یک جدول مقایسه سریع ۳ ردیفه، ۳ سؤال واقعی کاربران از نتایج جست‌وجو و لینک‌دهی داخلی به صفحه اصلی پوشه «${activeFolder.title}» را لحاظ کن.`,
        updatedAtText: 'پرامپت متن با هوش مصنوعی اصلاح شد',
      }));
      notify('پرامپت متن مقاله با هوش مصنوعی بهینه شد.', 'info');
    } else if (section === 'featuredImage') {
      setPromptDraft((prev) => ({
        ...prev,
        featuredImagePrompt: `تصویر ادیتوریال بسیار باکیفیت و مینیمال با نور نرم طبیعی برای موضوع «${activeItem.title}»، کنتراست واضح، عمق میدان سینمایی و هماهنگ با هویت بصری برند ${brandName} (آبی و فیروزه‌ای ملایم)، بدون نوشته اضافه.`,
        updatedAtText: 'پرامپت تصویر شاخص اصلاح شد',
      }));
      notify('پرامپت تصویر شاخص با هوش مصنوعی بهبود یافت.', 'info');
    } else if (section === 'inlineImages') {
      setPromptDraft((prev) => ({
        ...prev,
        inlineImagePrompts: [
          ...prev.inlineImagePrompts,
          `تصویر آموزشی بخش مزایا و معایب برای «${activeItem.title}» با آیکون‌های ساده و رنگ روشن`,
        ],
        updatedAtText: 'پرامپت تصاویر داخل صفحه به‌روز شد',
      }));
      notify('یک پیشنهاد تصویر داخلی جدید با هوش مصنوعی افزوده شد.', 'info');
    } else {
      setPromptDraft((prev) => ({
        ...prev,
        metaTitle: `${activeItem.title} (راهنمای کامل ۱۴۰۵) | ${brandName}`,
        metaDescription: `پاسخ سریع و تخصصی درباره «${activeItem.title}» بر پایه بررسی ${engineLabel}. مقایسه واقعی، نکات کاربردی و چک‌لیست تصمیم‌گیری در ${brandName}.`,
        directAnswer: `خلاصه سریع: اگر به‌دنبال نتیجه مطمئن در موضوع «${activeItem.title}» هستید، ابتدا معیارهای کلیدی را بر اساس نیاز واقعی بسنجید، مدل‌ها را کنار هم مقایسه کنید و سپس گزینه دارای ضمانت معتبر را از ${brandName} انتخاب نمایید.`,
        schemaEnabled: true,
        updatedAtText: 'تنظیمات سئو و GEO اصلاح شد',
      }));
      notify('تنظیمات سئو و پاسخ کوتاه با هوش مصنوعی بهینه شد.', 'info');
    }
  };

  const handleAddInlinePrompt = () => {
    const text = newInlinePrompt.trim();
    if (!text) return;
    setPromptDraft((prev) => ({
      ...prev,
      inlineImagePrompts: [...prev.inlineImagePrompts, text],
    }));
    setNewInlinePrompt('');
  };

  const handleRemoveInlinePrompt = (idx: number) => {
    setPromptDraft((prev) => ({
      ...prev,
      inlineImagePrompts: prev.inlineImagePrompts.filter((_, i) => i !== idx),
    }));
  };

  const handleApproveAndGoToStudio = () => {
    if (!activeFolder || !activeItem) {
      router.push('/studio');
      return;
    }
    const approvedPack: TopicPromptPack = {
      ...promptDraft,
      approved: true,
      updatedAtText: 'تأییدشده و ارسال‌شده به استودیو',
    };
    const itemSource = activeItem.researchSource ?? activeFolder.researchSource ?? defaultSource;
    updateTopicItem(activeFolder.id, activeItem.id, {
      promptPack: approvedPack,
      researchSource: itemSource,
    });
    loadTopicIntoStudio(
      activeItem.title,
      `${activeFolder.parentCategory} > ${activeFolder.title}`,
      approvedPack,
      itemSource
    );
    router.push('/studio');
  };

  const handleSuggestTree = () => {
    if (suggestingTree) return;
    setSuggestingTree(true);
    const stamp = Date.now();
    const chosenSource = defaultSource;
    window.setTimeout(() => {
      const siteType = activeProject.siteType;
      const suggested: TopicFolder[] =
        siteType === 'فروشگاهی'
          ? [
              {
                id: `fld-ai-${stamp}-1`,
                title: 'لپ‌تاپ مهندسی و معماری',
                parentCategory: 'لپ‌تاپ و تجهیزات دیجیتال',
                coverageLabel: 'نیاز به تکمیل',
                coverageLevel: 'warning',
                keywordsCount: 9,
                pagesCount: 3,
                summary:
                  'پوشه پیشنهادی هوش مصنوعی برای جذب خریداران رشته‌های مهندسی، عمران، معماری و نرم‌افزارهای سه‌بعدی.',
                researchSource: chosenSource,
                coverImage: generateEditorialCoverDataUrl(
                  'لپ‌تاپ مهندسی و معماری',
                  activeProject.name,
                  1
                ),
                items: [
                  {
                    id: `it-ai-${stamp}-1a`,
                    type: 'pillar',
                    title: 'راهنمای کامل خرید لپ‌تاپ مهندسی و رندرینگ در ۱۴۰۵',
                    status: 'needs-content',
                    researchSource: chosenSource,
                    promptPack: makeDefaultPromptPack(
                      'راهنمای کامل خرید لپ‌تاپ مهندسی و رندرینگ در ۱۴۰۵',
                      'لپ‌تاپ مهندسی و معماری',
                      brandBook.siteName || activeProject.name,
                      chosenSource
                    ),
                  },
                  {
                    id: `it-ai-${stamp}-1b`,
                    type: 'cluster',
                    title: 'حداقل رم و کارت گرافیک برای اتوکد، رویت و سالیدورک',
                    status: 'needs-content',
                    researchSource: chosenSource,
                  },
                  {
                    id: `it-ai-${stamp}-1c`,
                    type: 'cluster',
                    title: 'مقایسه لپ‌تاپ ورک‌استیشن با لپ‌تاپ گیمینگ برای مهندسان',
                    status: 'draft',
                    researchSource: 'google',
                  },
                ],
              },
            ]
          : [
              {
                id: `fld-ai-${stamp}-1`,
                title: 'راهکارها و مقایسه تخصصی',
                parentCategory: 'محتوای مرجع برند',
                coverageLabel: 'نیاز به تکمیل',
                coverageLevel: 'warning',
                keywordsCount: 7,
                pagesCount: 2,
                summary:
                  'ساختار پیشنهادی برای افزایش دیده‌شدن برند در نتایج جست‌وجوی گوگل و پاسخ‌های هوش مصنوعی.',
                researchSource: chosenSource,
                coverImage: generateEditorialCoverDataUrl(
                  'راهکارها و مقایسه تخصصی',
                  activeProject.name,
                  2
                ),
                items: [
                  {
                    id: `it-ai-${stamp}-1a`,
                    type: 'pillar',
                    title: 'راهنمای جامع انتخاب بهترین راهکار برای کسب‌وکارهای ایرانی',
                    status: 'needs-content',
                    researchSource: chosenSource,
                  },
                  {
                    id: `it-ai-${stamp}-1b`,
                    type: 'cluster',
                    title: 'پاسخ به ۱۰ سؤال پرتکرار مشتریان پیش از تصمیم خرید',
                    status: 'needs-content',
                    researchSource: 'google',
                  },
                ],
              },
            ];
      addSuggestedFolders(suggested);
      setSelectedFolderId(suggested[0].id);
      setSelectedItemId(suggested[0].items[0].id);
      setSuggestingTree(false);
    }, 350);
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
      title="درخت موضوعی و بازبینی پرامپت‌ها"
      subtitle="ساختار پوشه‌ها از روی کلیدواژه‌ها، برچسب منبع تحقیق و ویرایش ۴ بخش پرامپت پیش از تولید محتوا"
      headerAction={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSuggestTree}
            disabled={suggestingTree}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-geo-teal hover:opacity-95 disabled:opacity-60 text-on-geo-teal text-[12px] font-bold cursor-pointer whitespace-nowrap"
          >
            {suggestingTree ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>پیشنهاد ساختار با هوش مصنوعی</span>
          </button>
          <button
            type="button"
            onClick={openAddFolder}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-surface hover:border-primary text-[12px] font-bold text-text-primary cursor-pointer whitespace-nowrap"
          >
            <FolderPlus className="w-4 h-4 text-primary" />
            <span>پوشه جدید</span>
          </button>
        </div>
      }
    >
      {/* Unified Stepper */}
      <WizardStepper currentStep={3} />

      {/* Top Large Visual Tree Map */}
      <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-border">
          <div>
            <h2 className="font-bold text-[17px] text-text-primary flex items-center gap-2">
              <Network className="w-5 h-5 text-primary shrink-0" />
              <span>نقشه درختی موضوعات سایت</span>
            </h2>
            <p className="text-[12px] text-text-secondary mt-1 tabular-nums">
              ساخته‌شده از {formatNumber(selectedKeywordsCount)} کلیدواژه انتخاب‌شده ·{' '}
              {formatNumber(state.folders.length)} پوشه · {formatNumber(totalArticles)} عنوان مقاله ·{' '}
              <span className="text-on-warning-soft font-bold">
                {formatNumber(missingInternalLinksTotal)} بدون لینک داخلی
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="جست‌وجوی پوشه یا مقاله..."
                className="w-full pr-9 pl-3 py-2 rounded-xl border border-border bg-canvas text-[12px] text-text-primary focus:border-primary focus:outline-none"
              />
            </div>
            <select
              value={coverageFilter}
              onChange={(e) => setCoverageFilter(e.target.value as 'all' | CoverageLevel)}
              aria-label="فیلتر پوشش"
              className="px-3 py-2 rounded-xl border border-border bg-canvas text-[12px] text-text-primary focus:border-primary focus:outline-none"
            >
              <option value="all">همه وضعیت‌ها</option>
              <option value="strong">پوشش قوی</option>
              <option value="medium">پوشش متوسط</option>
              <option value="warning">نیاز به تکمیل</option>
            </select>
          </div>
        </div>

        {/* Visual Hierarchical Map Grid */}
        <div className="flex flex-col gap-5">
          {/* Site Root Node */}
          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 rounded-2xl bg-gradient-to-l from-primary to-primary-hover text-on-primary shadow-sm flex items-center gap-2.5">
              <Globe className="w-4 h-4 shrink-0" />
              <div>
                <p className="font-bold text-[13px]">{activeProject.name}</p>
                <p className="text-[11px] text-white/80" dir="ltr">
                  {activeProject.domain}
                </p>
              </div>
            </div>
            <span className="h-px flex-1 bg-primary/30 hidden sm:block" aria-hidden="true" />
            <span className="text-[11px] text-text-muted hidden sm:inline">
              روی هر عنوان کلیک کنید تا پرامپت‌های آن در پایین باز شود
            </span>
          </div>

          {filteredFolders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border-strong bg-canvas p-8 text-center text-[13px] text-text-secondary">
              هیچ پوشه یا عنوانی با فیلتر انتخاب‌شده یافت نشد.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
              {filteredFolders.map((folder) => {
                const isFolderSelected = activeFolder?.id === folder.id;
                const folderSource = folder.researchSource ?? defaultSource;
                return (
                  <div
                    key={folder.id}
                    className={`rounded-2xl border p-4 flex flex-col gap-3 transition-colors ${
                      isFolderSelected
                        ? 'bg-primary-soft/25 border-primary'
                        : 'bg-canvas border-border hover:border-border-strong'
                    }`}
                  >
                    {/* Folder Header */}
                    <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-border/80">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFolderId(folder.id);
                          if (folder.items[0]) setSelectedItemId(folder.items[0].id);
                        }}
                        className="text-right min-w-0 flex-1 cursor-pointer group"
                      >
                        <div className="flex items-center gap-1.5 text-[11px] text-text-muted">
                          <FolderOpen className="w-3.5 h-3.5 text-primary shrink-0" />
                          <span className="truncate">{folder.parentCategory}</span>
                        </div>
                        <h3 className="font-bold text-[15px] text-text-primary group-hover:text-primary mt-0.5 truncate">
                          {folder.title}
                        </h3>
                        <p className="text-[11px] text-on-geo-teal-soft font-medium mt-0.5">
                          {getSourceLabel(folderSource)} · {formatNumber(folder.items.length)} مقاله
                        </p>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        {!folder.coverImage && (
                          <button
                            type="button"
                            onClick={() => handleGenerateFolderCover(folder)}
                            title="ساخت تصویر پوشه"
                            aria-label="ساخت تصویر پوشه"
                            className="p-1.5 rounded-lg border border-border bg-surface text-primary hover:bg-primary-soft cursor-pointer"
                          >
                            <ImagePlus className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditFolder(folder)}
                          title="ویرایش پوشه"
                          aria-label={`ویرایش پوشه ${folder.title}`}
                          className="p-1.5 rounded-lg border border-border bg-surface text-text-secondary hover:text-primary cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingFolder(folder)}
                          title="حذف پوشه"
                          aria-label={`حذف پوشه ${folder.title}`}
                          className="p-1.5 rounded-lg border border-border bg-surface text-error hover:bg-error-soft cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Tree Branches inside folder */}
                    <div className="relative pr-4 flex flex-col gap-2 flex-1">
                      <span
                        aria-hidden="true"
                        className="absolute right-1.5 top-0 bottom-3 w-px bg-primary/35"
                      />
                      {folder.items.map((item) => {
                        const isItemSelected =
                          activeFolder?.id === folder.id && activeItem?.id === item.id;
                        const statusMeta = getStatusMeta(item.status);
                        const StatusIcon = statusMeta.icon;
                        const itemSource = item.researchSource ?? folderSource;
                        return (
                          <div key={item.id} className="relative">
                            <span
                              aria-hidden="true"
                              className={`absolute -right-2.5 top-4 w-2.5 h-px ${
                                isItemSelected ? 'bg-primary' : 'bg-primary/40'
                              }`}
                            />
                            <span
                              aria-hidden="true"
                              className={`absolute -right-[13px] top-[13px] w-2 h-2 rounded-full ${
                                item.type === 'pillar' ? 'bg-primary' : 'bg-geo-teal'
                              }`}
                            />
                            <button
                              type="button"
                              onClick={() => handleSelectArticle(folder.id, item.id)}
                              className={`w-full text-right p-2.5 rounded-xl border transition-colors cursor-pointer flex flex-col gap-1 ${
                                isItemSelected
                                  ? 'bg-surface border-primary shadow-sm'
                                  : 'bg-surface/80 border-border hover:border-primary/50'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                                <span
                                  className={
                                    item.type === 'pillar' ? 'text-primary' : 'text-violet'
                                  }
                                >
                                  {item.type === 'pillar'
                                    ? 'صفحه اصلی موضوعی'
                                    : 'مقاله زیرمجموعه'}
                                </span>
                                <span className={`inline-flex items-center gap-0.5 ${statusMeta.textClass}`}>
                                  <StatusIcon className="w-3 h-3" />
                                  {statusMeta.label}
                                </span>
                              </div>
                              <p className="text-[12px] font-bold text-text-primary leading-snug line-clamp-2">
                                {item.title}
                              </p>
                              <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] text-text-muted pt-0.5">
                                <span className="text-on-geo-teal-soft font-medium">
                                  {getSourceLabel(itemSource)}
                                </span>
                                <div className="flex items-center gap-1.5">
                                  {!item.targetUrl && (
                                    <span className="text-on-warning-soft inline-flex items-center gap-0.5">
                                      <Link2Off className="w-2.5 h-2.5" />
                                      بدون لینک
                                    </span>
                                  )}
                                  {item.promptPack?.approved && (
                                    <span className="text-on-geo-teal-soft inline-flex items-center gap-0.5 font-bold">
                                      <CheckCheck className="w-3 h-3" />
                                      تأییدشده
                                    </span>
                                  )}
                                </div>
                              </div>
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => openAddItem(folder.id)}
                      className="w-full py-2 rounded-xl border border-dashed border-border-strong bg-surface hover:border-primary text-[11px] font-bold text-primary inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>افزودن عنوان به این پوشه</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Prompt Review & Edit Panel (4 Clear Sections) */}
      {activeFolder && activeItem && (
        <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-border">
            <div className="flex items-start gap-3 min-w-0">
              {activeFolder.coverImage && (
                <SafeImage
                  src={activeFolder.coverImage}
                  alt={activeFolder.title}
                  width={120}
                  height={80}
                  className="w-16 h-12 rounded-xl object-cover border border-border shrink-0 hidden sm:block"
                />
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                  <span className="text-primary">{activeFolder.title}</span>
                  <span className="text-text-muted">·</span>
                  <span className="text-on-geo-teal-soft">
                    {getSourceLabel(activeItem.researchSource ?? activeFolder.researchSource ?? defaultSource)}
                  </span>
                  {promptDraft.updatedAtText && (
                    <>
                      <span className="text-text-muted">·</span>
                      <span className="text-text-muted font-normal">{promptDraft.updatedAtText}</span>
                    </>
                  )}
                </div>
                <h2 className="font-bold text-[18px] text-text-primary mt-1 leading-snug">
                  بازبینی و ویرایش پرامپت‌ها: {activeItem.title}
                </h2>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openEditItem(activeFolder.id, activeItem)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-border bg-canvas hover:border-primary text-[12px] font-medium text-text-primary cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>ویرایش عنوان</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setDeletingItem({ folderId: activeFolder.id, item: activeItem })
                }
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-border bg-canvas text-[12px] font-medium text-error hover:bg-error-soft cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>حذف عنوان</span>
              </button>
              <button
                type="button"
                onClick={handleSavePromptDraft}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-primary/40 bg-primary-soft text-primary text-[12px] font-bold cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>ذخیره پرامپت‌ها</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 1. Article Text Prompt */}
            <div className="rounded-2xl bg-canvas border border-border p-4 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-[14px] text-text-primary flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary shrink-0" />
                  <span>۱. پرامپت متن مقاله</span>
                </h3>
                <button
                  type="button"
                  onClick={() => handleImproveWithAi('article')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary-soft text-primary text-[11px] font-bold cursor-pointer hover:bg-primary hover:text-on-primary transition-colors"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>اصلاح با هوش مصنوعی</span>
                </button>
              </div>
              <textarea
                rows={5}
                value={promptDraft.articlePrompt}
                onChange={(e) =>
                  setPromptDraft((prev) => ({ ...prev, articlePrompt: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-[13px] leading-relaxed text-text-primary focus:border-primary focus:outline-none"
              />
            </div>

            {/* 2. Featured Cover Image Prompt */}
            <div className="rounded-2xl bg-canvas border border-border p-4 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-[14px] text-text-primary flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-geo-teal shrink-0" />
                  <span>۲. پرامپت تصویر شاخص</span>
                </h3>
                <button
                  type="button"
                  onClick={() => handleImproveWithAi('featuredImage')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-geo-teal-soft text-on-geo-teal-soft text-[11px] font-bold cursor-pointer hover:bg-geo-teal hover:text-on-geo-teal transition-colors"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>اصلاح با هوش مصنوعی</span>
                </button>
              </div>
              <textarea
                rows={5}
                value={promptDraft.featuredImagePrompt}
                onChange={(e) =>
                  setPromptDraft((prev) => ({ ...prev, featuredImagePrompt: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-[13px] leading-relaxed text-text-primary focus:border-primary focus:outline-none"
              />
            </div>

            {/* 3. Inline In-Article Image Prompts */}
            <div className="rounded-2xl bg-canvas border border-border p-4 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-[14px] text-text-primary flex items-center gap-2">
                  <ImagePlus className="w-4 h-4 text-violet shrink-0" />
                  <span>
                    ۳. پرامپت تصاویر داخل صفحه ({formatNumber(promptDraft.inlineImagePrompts.length)})
                  </span>
                </h3>
                <button
                  type="button"
                  onClick={() => handleImproveWithAi('inlineImages')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-violet-soft text-on-violet-soft text-[11px] font-bold cursor-pointer hover:opacity-90"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>اصلاح با هوش مصنوعی</span>
                </button>
              </div>

              <div className="flex flex-col gap-2">
                {promptDraft.inlineImagePrompts.map((p, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <input
                      type="text"
                      value={p}
                      onChange={(e) =>
                        setPromptDraft((prev) => ({
                          ...prev,
                          inlineImagePrompts: prev.inlineImagePrompts.map((item, i) =>
                            i === idx ? e.target.value : item
                          ),
                        }))
                      }
                      aria-label={`پرامپت تصویر داخلی ${toPersianDigits(idx + 1)}`}
                      className="flex-1 px-3 py-2 rounded-xl border border-border bg-surface text-[12px] text-text-primary focus:border-primary focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveInlinePrompt(idx)}
                      aria-label="حذف پرامپت تصویر داخلی"
                      className="p-2 rounded-xl border border-border bg-surface text-error hover:bg-error-soft cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={newInlinePrompt}
                  onChange={(e) => setNewInlinePrompt(e.target.value)}
                  placeholder="توضیح تصویر جدید داخل مقاله..."
                  className="flex-1 px-3 py-2 rounded-xl border border-border bg-surface text-[12px] text-text-primary focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddInlinePrompt}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-primary text-on-primary text-[12px] font-bold cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>افزودن</span>
                </button>
              </div>
            </div>

            {/* 4. SEO & GEO Config */}
            <div className="rounded-2xl bg-canvas border border-border p-4 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-[14px] text-text-primary flex items-center gap-2">
                  <Settings2 className="w-4 h-4 text-primary shrink-0" />
                  <span>۴. تنظیمات سئو و دیده‌شدن در هوش مصنوعی</span>
                </h3>
                <button
                  type="button"
                  onClick={() => handleImproveWithAi('seo')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary-soft text-primary text-[11px] font-bold cursor-pointer hover:bg-primary hover:text-on-primary transition-colors"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>اصلاح با هوش مصنوعی</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-bold text-text-secondary">
                    عنوان نمایش در گوگل
                  </span>
                  <input
                    type="text"
                    value={promptDraft.metaTitle}
                    onChange={(e) =>
                      setPromptDraft((prev) => ({ ...prev, metaTitle: e.target.value }))
                    }
                    className="px-3 py-2 rounded-xl border border-border bg-surface text-[12px] text-text-primary focus:border-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-bold text-text-secondary">
                    نشانی کوتاه صفحه (Slug)
                  </span>
                  <input
                    type="text"
                    dir="ltr"
                    value={promptDraft.slug}
                    onChange={(e) =>
                      setPromptDraft((prev) => ({ ...prev, slug: e.target.value }))
                    }
                    className="px-3 py-2 rounded-xl border border-border bg-surface text-[12px] text-text-primary focus:border-primary focus:outline-none"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold text-text-secondary">
                  توضیحات متا در گوگل
                </span>
                <textarea
                  rows={2}
                  value={promptDraft.metaDescription}
                  onChange={(e) =>
                    setPromptDraft((prev) => ({ ...prev, metaDescription: e.target.value }))
                  }
                  className="px-3 py-2 rounded-xl border border-border bg-surface text-[12px] leading-relaxed text-text-primary focus:border-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold text-on-geo-teal-soft">
                  پاسخ کوتاه برای هوش مصنوعی
                </span>
                <textarea
                  rows={2}
                  value={promptDraft.directAnswer}
                  onChange={(e) =>
                    setPromptDraft((prev) => ({ ...prev, directAnswer: e.target.value }))
                  }
                  className="px-3 py-2 rounded-xl border border-geo-teal/35 bg-geo-teal-soft/25 text-[12px] leading-relaxed text-text-primary focus:border-geo-teal focus:outline-none"
                />
              </label>

              <label className="inline-flex items-center gap-2 text-[12px] text-text-primary cursor-pointer pt-0.5">
                <input
                  type="checkbox"
                  checked={promptDraft.schemaEnabled}
                  onChange={(e) =>
                    setPromptDraft((prev) => ({ ...prev, schemaEnabled: e.target.checked }))
                  }
                  className="accent-geo-teal w-4 h-4"
                />
                <span>تولید خودکار داده ساختاریافته (Schema)</span>
              </label>
            </div>
          </div>

          {/* Primary Approve CTA inside Prompt Review */}
          <div className="rounded-2xl bg-gradient-to-l from-geo-teal-soft/60 via-surface to-primary-soft/50 border border-geo-teal/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-[13px] text-text-primary">
              <p className="font-bold">پرامپت‌های این مقاله را بررسی کردید؟</p>
              <p className="text-[12px] text-text-secondary mt-0.5">
                پس از تأیید، وارد مرحله تولید انتخابی متن، تصویر شاخص، تصاویر داخلی و فایل llms.txt می‌شوید.
              </p>
            </div>
            <button
              type="button"
              onClick={handleApproveAndGoToStudio}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-geo-teal hover:opacity-95 text-on-geo-teal text-[13px] font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              <CheckCheck className="w-4 h-4" />
              <span>تأیید پرامپت‌ها و رفتن به تولید محتوا</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      <WizardBottomBar
        prevHref="/keywords"
        nextLabel="ذخیره و ادامه به گام بعد"
        onNext={handleApproveAndGoToStudio}
      />

      {/* Folder Modal */}
      <Modal
        open={folderModalOpen}
        onClose={() => setFolderModalOpen(false)}
        title={editingFolder ? 'ویرایش پوشه موضوعی' : 'ایجاد پوشه موضوعی جدید'}
      >
        <form onSubmit={handleSaveFolder} className="flex flex-col gap-3.5">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-text-primary">عنوان پوشه</span>
            <input
              type="text"
              required
              autoFocus
              value={folderForm.title}
              onChange={(e) => setFolderForm({ ...folderForm, title: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[14px] text-text-primary focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-text-primary">دسته‌بندی والد</span>
            <input
              type="text"
              value={folderForm.parentCategory}
              onChange={(e) => setFolderForm({ ...folderForm, parentCategory: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-border bg-canvas text-[14px] text-text-primary focus:border-primary focus:outline-none"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">وضعیت پوشش</span>
              <select
                value={folderForm.coverageLevel}
                onChange={(e) =>
                  setFolderForm({ ...folderForm, coverageLevel: e.target.value as CoverageLevel })
                }
                className="px-3 py-2.5 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
              >
                <option value="strong">پوشش قوی</option>
                <option value="medium">پوشش متوسط</option>
                <option value="warning">نیاز به تکمیل</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">تعداد کلیدواژه</span>
              <input
                type="number"
                min={0}
                value={folderForm.keywordsCount}
                onChange={(e) => setFolderForm({ ...folderForm, keywordsCount: e.target.value })}
                className="px-3 py-2.5 rounded-xl border border-border bg-canvas text-[13px] tabular-nums text-text-primary focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">تعداد صفحه</span>
              <input
                type="number"
                min={0}
                value={folderForm.pagesCount}
                onChange={(e) => setFolderForm({ ...folderForm, pagesCount: e.target.value })}
                className="px-3 py-2.5 rounded-xl border border-border bg-canvas text-[13px] tabular-nums text-text-primary focus:border-primary focus:outline-none"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-text-primary">توضیح کوتاه</span>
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
              className="px-4 py-2 rounded-xl bg-primary text-on-primary text-[13px] font-bold cursor-pointer"
            >
              ذخیره پوشه
            </button>
          </div>
        </form>
      </Modal>

      {/* Topic Item Modal */}
      <Modal
        open={itemModalOpen}
        onClose={() => setItemModalOpen(false)}
        title={editingItem ? 'ویرایش عنوان در خوشه' : 'افزودن عنوان جدید به پوشه'}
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
              className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[14px] text-text-primary focus:border-primary focus:outline-none"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">نوع محتوا</span>
              <select
                value={itemForm.type}
                onChange={(e) => setItemForm({ ...itemForm, type: e.target.value as TopicItemType })}
                className="px-3 py-2.5 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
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
                className="px-3 py-2.5 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
              >
                <option value="needs-content">نیاز به محتوا</option>
                <option value="draft">پیش‌نویس</option>
                <option value="published">منتشرشده</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">منبع تحقیق</span>
              <select
                value={itemForm.researchSource}
                onChange={(e) =>
                  setItemForm({ ...itemForm, researchSource: e.target.value as ResearchSource })
                }
                className="px-3 py-2.5 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
              >
                <option value="perplexity">بررسی‌شده با Perplexity</option>
                <option value="google">بر اساس جست‌وجوی گوگل</option>
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-text-primary">
              نشانی لینک داخلی (اختیاری)
            </span>
            <input
              type="text"
              dir="ltr"
              value={itemForm.targetUrl}
              onChange={(e) => setItemForm({ ...itemForm, targetUrl: e.target.value })}
              placeholder="/blog/example-article"
              className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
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
              className="px-4 py-2 rounded-xl bg-primary text-on-primary text-[13px] font-bold cursor-pointer"
            >
              ذخیره عنوان
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDeleteModal
        open={Boolean(deletingFolder)}
        onClose={() => setDeletingFolder(null)}
        onConfirm={() => deletingFolder && deleteFolder(deletingFolder.id)}
        title="تأیید حذف پوشه موضوعی"
        itemLabel={deletingFolder?.title ?? ''}
      />

      <ConfirmDeleteModal
        open={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={() =>
          deletingItem && deleteTopicItem(deletingItem.folderId, deletingItem.item.id)
        }
        title="تأیید حذف عنوان"
        itemLabel={deletingItem?.item.title ?? ''}
      />
    </AppShell>
  );
}
