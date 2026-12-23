'use client';

import { useMemo, useState } from 'react';
import {
  Play,
  Plus,
  Pencil,
  Trash2,
  RotateCw,
  MessageSquareText,
  Save,
  Clock,
  Send,
  Copy,
  Globe,
  Code2,
  Info,
  FolderDown,
  Download,
  ClipboardCheck,
  CheckCircle2,
  CalendarClock,
  Sparkles,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Modal } from '@/components/shared/Modal';
import { ConfirmDeleteModal } from '@/components/shared/ConfirmDeleteModal';
import { JalaliDatePicker } from '@/components/shared/JalaliDatePicker';
import { ServiceQuoteModal } from '@/components/shared/ServiceQuoteModal';
import { WizardStepper, WizardBottomBar } from '@/components/shared/WizardNav';
import { useApp } from '@/context/AppContext';
import { SERVICE_CATALOG } from '@/data/catalog';
import type { PublishCadence, PublishChannelId, QueueItem, QueueStatus } from '@/types';
import { formatJalaliDisplay, formatJalaliKey, getTodayJalaliTehran } from '@/utils/jalali';
import { formatNumber, formatToman, toPersianDigits } from '@/utils/format';

const DIRECT_CHANNEL_IDS = new Set<PublishChannelId>([
  'wordpress',
  'custom-api',
  'bale',
  'eitaa',
  'rubika',
]);

type DeliveryTab = 'wordpress' | 'custom-api' | 'manual-download';

const CADENCE_OPTIONS: Array<{ value: PublishCadence; label: string; desc: string }> = [
  { value: 'daily', label: 'روزانه', desc: 'انتشار یک مطلب در هر روز' },
  { value: 'every-other-day', label: 'یک روز در میان', desc: 'تعادل مناسب برای رشد مستمر' },
  { value: 'weekly', label: 'هفتگی', desc: 'یک مقاله جامع در هفته' },
  { value: 'custom-date', label: 'تاریخ دلخواه شمسی', desc: 'انتخاب دستی روز انتشار' },
];

function triggerJsonDownload(filename: string, payload: unknown) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function PublishingPage() {
  const {
    state,
    updatePublishSettings,
    updateStudioDoc,
    toggleChannelConnection,
    addQueueItem,
    updateQueueItem,
    deleteQueueItem,
    runQueueNow,
    retryQueueItem,
    saveQueueFeedback,
    notify,
  } = useApp();

  const settings = state.publishSettings;
  const activeProject = state.projects[state.activeProjectId];
  const apiService = SERVICE_CATALOG.find((s) => s.id === 'svc-api');

  const [deliveryTab, setDeliveryTab] = useState<DeliveryTab>(
    settings.connectionType === 'custom-api' ? 'custom-api' : 'wordpress'
  );
  const [endpointUrl, setEndpointUrl] = useState(settings.endpointUrl);
  const [wpUsername, setWpUsername] = useState(settings.wpUsername || 'admin_geoseox');
  const [wpAppPasswordHint, setWpAppPasswordHint] = useState(
    settings.wpAppPasswordHint || 'xxxx xxxx xxxx 4821'
  );
  const [apiKeyHint, setApiKeyHint] = useState(settings.apiKeyHint || 'gsx_live_••••_92f4');
  const [statusFilter, setStatusFilter] = useState<'all' | QueueStatus>('all');
  const [quoteOpen, setQuoteOpen] = useState(false);

  // Step 2: Schedule & test publish state
  const [scheduleDate, setScheduleDate] = useState(() =>
    formatJalaliKey(getTodayJalaliTehran())
  );
  const [scheduleTime, setScheduleTime] = useState(settings.scheduleSlots[0] || '14:00');
  const [testResult, setTestResult] = useState<string | null>(null);
  const publishCadence = state.studioDoc.publishCadence || 'daily';

  // Queue Add/Edit Modal
  const [queueModalOpen, setQueueModalOpen] = useState(false);
  const [editingQueue, setEditingQueue] = useState<QueueItem | null>(null);
  const [deletingQueue, setDeletingQueue] = useState<QueueItem | null>(null);
  const [queueForm, setQueueForm] = useState({
    title: '',
    channelId: 'wordpress' as PublishChannelId,
    scheduledDateJalali: formatJalaliKey(getTodayJalaliTehran()),
    scheduledTime: '14:00',
    status: 'ready' as QueueStatus,
    note: '',
  });

  // Feedback Modal
  const [feedbackTarget, setFeedbackTarget] = useState<QueueItem | null>(null);
  const [feedbackText, setFeedbackText] = useState('');

  const filteredQueue = useMemo(() => {
    return state.queue.filter((item) => statusFilter === 'all' || item.status === statusFilter);
  }, [state.queue, statusFilter]);

  const totalClusterArticles = useMemo(
    () => state.folders.reduce((sum, f) => sum + f.items.length, 0),
    [state.folders]
  );

  const channelCaptionPreview = useMemo(() => {
    const doc = state.studioDoc;
    return [
      `📌 ${doc.title}`,
      '',
      doc.directAnswer.trim() || doc.metaDescription,
      '',
      `🔗 مطالعه کامل در ${activeProject.domain}/blog/${doc.slug || 'article'}`,
      `#${activeProject.name.replace(/\s+/g, '_')} #سئو #هوش_مصنوعی`,
    ].join('\n');
  }, [state.studioDoc, activeProject.domain, activeProject.name]);

  const samplePayloadObj = {
    title: state.studioDoc.title,
    slug: state.studioDoc.slug,
    content_markdown: state.studioDoc.markdownBody.slice(0, 180) + '...',
    direct_answer: state.studioDoc.directAnswer,
    featured_image: `https://${activeProject.domain}/uploads/${state.studioDoc.coverFilename}`,
    inline_images: (state.studioDoc.inlineImages ?? []).map((img, i) => ({
      section: img.sectionTitle,
      filename: `inline-${i + 1}.svg`,
      prompt: img.prompt,
    })),
    seo_meta: {
      meta_title: state.studioDoc.metaTitle,
      meta_description: state.studioDoc.metaDescription,
      schema_enabled: state.studioDoc.hasSchema,
    },
  };

  const samplePayload = JSON.stringify(samplePayloadObj, null, 2);

  const handleDownloadOpenApiSpec = () => {
    const spec = {
      openapi: '3.1.0',
      info: {
        title: 'GeoSEOx Content Delivery API',
        version: '1.0.0',
        description: 'استاندارد دریافت خودکار مقاله، تصویر شاخص، تصاویر داخلی و متادیتای سئو و GEO',
      },
      servers: [{ url: endpointUrl || `https://${activeProject.domain}/api/geoseox` }],
      paths: {
        '/publish': {
          post: {
            summary: 'دریافت مقاله و تصاویر تولیدشده از جئوسئوایکس',
            security: [{ BearerAuth: [] }],
            requestBody: {
              required: true,
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['title', 'content_markdown', 'seo_meta'],
                    properties: {
                      title: { type: 'string' },
                      slug: { type: 'string' },
                      content_markdown: { type: 'string' },
                      direct_answer: { type: 'string' },
                      featured_image: { type: 'string' },
                      inline_images: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            section: { type: 'string' },
                            filename: { type: 'string' },
                            prompt: { type: 'string' },
                          },
                        },
                      },
                      seo_meta: {
                        type: 'object',
                        properties: {
                          meta_title: { type: 'string' },
                          meta_description: { type: 'string' },
                          schema_enabled: { type: 'boolean' },
                        },
                      },
                    },
                  },
                  example: samplePayloadObj,
                },
              },
            },
            responses: {
              '200': { description: 'مقاله با موفقیت دریافت و ذخیره شد' },
            },
          },
        },
      },
      components: {
        securitySchemes: {
          BearerAuth: { type: 'http', scheme: 'bearer' },
        },
      },
    };
    triggerJsonDownload(`geoseox-api-spec-${activeProject.shortCode}.json`, spec);
    notify('فایل استاندارد API (OpenAPI JSON) دانلود شد.', 'success');
  };

  const handleDownloadClusterPackage = () => {
    const pkg = {
      packageName: `GeoSEOx-Clustered-Package-${activeProject.shortCode}`,
      exportedAtJalali: formatJalaliKey(getTodayJalaliTehran()),
      project: {
        name: activeProject.name,
        domain: activeProject.domain,
        siteType: activeProject.siteType,
      },
      folders: state.folders.map((folder) => ({
        folderName: folder.title,
        parentCategory: folder.parentCategory,
        summary: folder.summary,
        researchSource: folder.researchSource ?? 'perplexity',
        articles: folder.items.map((item) => ({
          title: item.title,
          type: item.type === 'pillar' ? 'صفحه اصلی موضوعی' : 'مقاله زیرمجموعه',
          status: item.status,
          researchSource: item.researchSource ?? folder.researchSource ?? 'perplexity',
          files: {
            article_text: `${item.id}.md`,
            featured_image: `${item.id}-cover.svg`,
            inline_images: (item.promptPack?.inlineImagePrompts ?? []).map(
              (_, idx) => `${item.id}-inline-${idx + 1}.svg`
            ),
            seo_meta: `${item.id}-seo.json`,
          },
          seoMeta: {
            metaTitle: item.promptPack?.metaTitle || item.title,
            metaDescription: item.promptPack?.metaDescription || folder.summary,
            slug: item.promptPack?.slug || item.id,
            directAnswer: item.promptPack?.directAnswer || '',
            schemaEnabled: item.promptPack?.schemaEnabled ?? true,
          },
          prompts: item.promptPack ?? null,
        })),
      })),
      latestStudioArticle: {
        title: state.studioDoc.title,
        slug: state.studioDoc.slug,
        directAnswer: state.studioDoc.directAnswer,
        markdownBody: state.studioDoc.markdownBody,
        coverFilename: state.studioDoc.coverFilename,
        inlineImagesCount: (state.studioDoc.inlineImages ?? []).length,
        metaTitle: state.studioDoc.metaTitle,
        metaDescription: state.studioDoc.metaDescription,
      },
    };
    triggerJsonDownload(`geoseox-clustered-content-${activeProject.shortCode}.json`, pkg);
    notify('پکیج خوشه‌بندی‌شده محتوا و تصاویر دانلود شد.', 'success');
  };

  const handleSaveConnection = (e: React.FormEvent) => {
    e.preventDefault();
    updatePublishSettings({
      connectionType: deliveryTab === 'custom-api' ? 'custom-api' : 'wordpress',
      endpointUrl: endpointUrl.trim() || settings.endpointUrl,
      wpUsername: wpUsername.trim() || settings.wpUsername,
      wpAppPasswordHint: wpAppPasswordHint.trim() || settings.wpAppPasswordHint,
      apiKeyHint: apiKeyHint.trim() || settings.apiKeyHint,
    });
  };

  const handleTestPublish = () => {
    const dest =
      deliveryTab === 'wordpress'
        ? 'وردپرس و ووکامرس'
        : deliveryTab === 'custom-api'
          ? 'سایت اختصاصی (API)'
          : 'بسته دانلود خوشه‌بندی‌شده';
    const msg = `اتصال با «${dest}» با موفقیت بررسی شد و یک پیش‌نویس تستی برای «${state.studioDoc.title}» آماده ارسال است.`;
    setTestResult(msg);
    notify('انتشار تستی با موفقیت شبیه‌سازی شد.', 'success');
  };

  const handleCopyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(`${label} در حافظه کپی شد.`, 'success');
    } catch {
      notify('امکان کپی خودکار نبود؛ متن را به‌صورت دستی کپی کنید.', 'info');
    }
  };

  const openAddQueue = (defaultTime = '14:00') => {
    setEditingQueue(null);
    setQueueForm({
      title: '',
      channelId: 'wordpress',
      scheduledDateJalali: formatJalaliKey(getTodayJalaliTehran()),
      scheduledTime: defaultTime,
      status: 'ready',
      note: '',
    });
    setQueueModalOpen(true);
  };

  const openEditQueue = (item: QueueItem) => {
    setEditingQueue(item);
    setQueueForm({
      title: item.title,
      channelId: item.channelId,
      scheduledDateJalali: item.scheduledDateJalali,
      scheduledTime: item.scheduledTime,
      status: item.status,
      note: item.note || '',
    });
    setQueueModalOpen(true);
  };

  const handleSaveQueue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!queueForm.title.trim()) return;
    const ch = settings.channels.find((c) => c.id === queueForm.channelId);
    const payload = {
      title: queueForm.title.trim(),
      channelId: queueForm.channelId,
      platform: ch?.name || 'وردپرس و ووکامرس',
      scheduledDateJalali: queueForm.scheduledDateJalali,
      scheduledTime: queueForm.scheduledTime,
      status: queueForm.status,
      attempts: editingQueue?.attempts ?? 0,
      maxAttempts: 3,
      note: queueForm.note.trim() || undefined,
    };
    if (editingQueue) {
      updateQueueItem(editingQueue.id, payload);
    } else {
      addQueueItem(payload);
    }
    setQueueModalOpen(false);
  };

  const statusText = (status: QueueStatus) => {
    if (status === 'published') return 'منتشرشده';
    if (status === 'sending') return 'در حال ارسال';
    if (status === 'failed') return 'خطای ارسال';
    return 'آماده ارسال';
  };

  return (
    <AppShell
      title="معرفی سایت، تحویل محتوا و زمان‌بندی انتشار"
      subtitle="ابتدا روش تحویل محتوا به سایت خود را مشخص کنید، سپس تست اتصال و برنامه انتشار را تنظیم نمایید"
    >
      {/* Unified Stepper */}
      <WizardStepper currentStep={5} />

      {/* STEP 1 FIRST: Site Intro & Delivery Method (3 Clear Tabs) */}
      <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold text-primary">بخش اول · پیش از زمان‌بندی</p>
            <h2 className="font-bold text-[18px] text-text-primary mt-0.5">
              معرفی سایت و انتخاب روش تحویل محتوا
            </h2>
            <p className="text-[12px] text-text-secondary mt-0.5">
              یکی از ۳ روش تحویل مستقیم به وردپرس، اتصال API اختصاصی یا دانلود خوشه‌بندی‌شده را انتخاب کنید.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-[13px] text-text-primary cursor-pointer">
            <input
              type="checkbox"
              checked={settings.autoPublishActive}
              onChange={(e) => updatePublishSettings({ autoPublishActive: e.target.checked })}
              className="w-4 h-4 accent-geo-teal"
            />
            <span>انتشار خودکار فعال باشد</span>
          </label>
        </div>

        {/* 3 Delivery Method Tabs */}
        <div
          className="grid grid-cols-1 md:grid-cols-3 gap-3"
          role="tablist"
          aria-label="روش تحویل محتوا"
        >
          <button
            type="button"
            role="tab"
            aria-selected={deliveryTab === 'wordpress'}
            onClick={() => setDeliveryTab('wordpress')}
            className={`p-4 rounded-xl border text-right flex items-center gap-3 transition-colors cursor-pointer ${
              deliveryTab === 'wordpress'
                ? 'bg-primary-soft border-primary'
                : 'bg-canvas border-border hover:border-border-strong'
            }`}
          >
            <span className="w-10 h-10 rounded-xl bg-surface border border-border flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5 text-primary" />
            </span>
            <div className="min-w-0">
              <p className="font-bold text-[14px] text-text-primary">وردپرس و ووکامرس</p>
              <p className="text-[11px] text-text-secondary mt-0.5">
                اتصال سریع با رمز عبور اپلیکیشن
              </p>
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={deliveryTab === 'custom-api'}
            onClick={() => setDeliveryTab('custom-api')}
            className={`p-4 rounded-xl border text-right flex items-center gap-3 transition-colors cursor-pointer ${
              deliveryTab === 'custom-api'
                ? 'bg-geo-teal-soft/60 border-geo-teal'
                : 'bg-canvas border-border hover:border-border-strong'
            }`}
          >
            <span className="w-10 h-10 rounded-xl bg-surface border border-border flex items-center justify-center shrink-0">
              <Code2 className="w-5 h-5 text-geo-teal" />
            </span>
            <div className="min-w-0">
              <p className="font-bold text-[14px] text-text-primary">سایت اختصاصی (API)</p>
              <p className="text-[11px] text-text-secondary mt-0.5">
                مشخصات استاندارد API یا سفارش اتصال
              </p>
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={deliveryTab === 'manual-download'}
            onClick={() => setDeliveryTab('manual-download')}
            className={`p-4 rounded-xl border text-right flex items-center gap-3 transition-colors cursor-pointer ${
              deliveryTab === 'manual-download'
                ? 'bg-violet-soft/60 border-violet'
                : 'bg-canvas border-border hover:border-border-strong'
            }`}
          >
            <span className="w-10 h-10 rounded-xl bg-surface border border-border flex items-center justify-center shrink-0">
              <FolderDown className="w-5 h-5 text-violet" />
            </span>
            <div className="min-w-0">
              <p className="font-bold text-[14px] text-text-primary">دانلود خوشه‌بندی‌شده</p>
              <p className="text-[11px] text-text-secondary mt-0.5">
                بسته یکپارچه پوشه‌بندی‌شده برای ورود دستی
              </p>
            </div>
          </button>
        </div>

        {/* Tab 1: WordPress */}
        {deliveryTab === 'wordpress' && (
          <form onSubmit={handleSaveConnection} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-text-primary">نشانی سایت وردپرسی</span>
                <input
                  type="url"
                  dir="ltr"
                  value={endpointUrl}
                  onChange={(e) => setEndpointUrl(e.target.value)}
                  placeholder="https://example.ir/wp-json/wp/v2/posts"
                  className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-text-primary">نام کاربری مدیر</span>
                <input
                  type="text"
                  dir="ltr"
                  value={wpUsername}
                  onChange={(e) => setWpUsername(e.target.value)}
                  placeholder="admin"
                  className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-text-primary">
                  رمز عبور اپلیکیشن (Application Password)
                </span>
                <input
                  type="password"
                  dir="ltr"
                  value={wpAppPasswordHint}
                  onChange={(e) => setWpAppPasswordHint(e.target.value)}
                  placeholder="xxxx xxxx xxxx xxxx"
                  className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
                />
              </label>
            </div>
            <div className="rounded-xl bg-primary-soft/40 border border-primary/20 p-3.5 flex items-start gap-2.5 text-[12px] text-text-secondary leading-relaxed">
              <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <p>
                <strong className="text-text-primary">راهنمای کوتاه:</strong> در پیشخوان وردپرس به
                مسیر «کاربران ← شناسنامه شما ← رمزهای عبور اپلیکیشن» بروید، نام{' '}
                <strong className="text-text-primary">GeoSEOx</strong> را وارد کنید و رمز ساخته شده را
                در فیلد بالا قرار دهید.
              </p>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[13px] font-bold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>ذخیره تنظیمات وردپرس</span>
              </button>
            </div>
          </form>
        )}

        {/* Tab 2: Custom API */}
        {deliveryTab === 'custom-api' && (
          <form onSubmit={handleSaveConnection} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-text-primary">
                  نشانی دریافت‌کننده (Endpoint URL)
                </span>
                <input
                  type="url"
                  dir="ltr"
                  value={endpointUrl}
                  onChange={(e) => setEndpointUrl(e.target.value)}
                  placeholder="https://example.ir/api/geoseox/publish"
                  className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-text-primary">
                  کلید امنیتی اتصال (Security Key)
                </span>
                <input
                  type="password"
                  dir="ltr"
                  value={apiKeyHint}
                  onChange={(e) => setApiKeyHint(e.target.value)}
                  placeholder="gsx_live_..."
                  className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
                />
              </label>
            </div>

            <div className="rounded-xl bg-canvas border border-border p-4 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[12px] font-bold text-text-primary">
                  ساختار استاندارد دریافت مقاله، تصویر شاخص، تصاویر داخلی و متای سئو
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadOpenApiSpec}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-geo-teal text-on-geo-teal text-[11px] font-bold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>دانلود استاندارد API (JSON)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyText(samplePayload, 'نمونه ساختار JSON')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-surface text-[11px] font-bold text-text-secondary hover:text-primary cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>کپی نمونه</span>
                  </button>
                </div>
              </div>
              <pre
                dir="ltr"
                className="text-left text-[11px] leading-relaxed p-3 rounded-lg bg-surface border border-border overflow-x-auto text-text-primary font-mono"
              >
                {samplePayload}
              </pre>
            </div>

            {/* Done-For-You Quote Inquiry Card (NEVER goes to cart) */}
            <div className="rounded-2xl bg-gradient-to-l from-primary-soft via-surface to-geo-teal-soft/45 border border-primary/30 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="min-w-0">
                <h3 className="font-bold text-[15px] text-text-primary">
                  ثبت سفارش پیاده‌سازی اتصال اختصاصی توسط تیم ما
                </h3>
                <p className="text-[12px] text-text-secondary mt-1 leading-relaxed">
                  اگر تیم فنی ندارید، اتصال امن سایت اختصاصی یا فروشگاه شما را با تست کامل و مستندات
                  دقیق پیاده‌سازی می‌کنیم. ابتدا استعلام قیمت ثبت کنید تا مظنه نهایی اعلام شود.
                </p>
                {apiService && (
                  <p className="text-[12px] font-bold text-primary mt-2 tabular-nums">
                    بازه تخمینی: {formatToman(apiService.basePriceToman)} تا{' '}
                    {formatToman(apiService.maxPriceToman)} · زمان اجرا: {apiService.timeline}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setQuoteOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-geo-teal hover:opacity-95 text-on-geo-teal text-[13px] font-bold shrink-0 cursor-pointer whitespace-nowrap"
              >
                <ClipboardCheck className="w-4 h-4" />
                <span>ثبت سفارش پیاده‌سازی اتصال اختصاصی توسط تیم ما</span>
              </button>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[13px] font-bold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>ذخیره تنظیمات API</span>
              </button>
            </div>
          </form>
        )}

        {/* Tab 3: Clustered Manual Download */}
        {deliveryTab === 'manual-download' && (
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl bg-violet-soft/35 border border-violet/30 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-col gap-1.5">
                <h3 className="font-bold text-[16px] text-text-primary flex items-center gap-2">
                  <FolderDown className="w-5 h-5 text-violet" />
                  <span>بسته یکپارچه و پوشه‌بندی‌شده برای آپلود دستی</span>
                </h3>
                <p className="text-[13px] text-text-secondary leading-relaxed max-w-2xl">
                  تمام پوشه‌های موضوعی، متن مقالات، ارجاع تصویر شاخص، تصاویر داخل صفحه، تنظیمات سئو و
                  پاسخ کوتاه هوش مصنوعی در یک فایل پکیج مرتب‌شده آماده دانلود است تا به‌سادگی در هر
                  سیستم مدیریت محتوا وارد کنید.
                </p>
                <p className="text-[12px] font-bold text-text-primary tabular-nums pt-1">
                  شامل {formatNumber(state.folders.length)} پوشه موضوعی ·{' '}
                  {formatNumber(totalClusterArticles)} عنوان مقاله · آخرین پیش‌نویس استودیو
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadClusterPackage}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[13px] font-bold cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>دانلود فایل پکیج خوشه‌بندی‌شده</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {state.folders.map((folder) => (
                <div
                  key={folder.id}
                  className="p-3.5 rounded-xl bg-canvas border border-border flex flex-col gap-1.5"
                >
                  <p className="font-bold text-[13px] text-text-primary truncate">{folder.title}</p>
                  <p className="text-[11px] text-text-secondary tabular-nums">
                    {formatNumber(folder.items.length)} مقاله + فایل‌های متای سئو و تصویر
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* STEP 2 AFTER STEP 1: Scheduling & Test Publish */}
      <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
          <div>
            <p className="text-[11px] font-bold text-on-geo-teal-soft">
              بخش دوم · پس از مشخص‌کردن روش تحویل
            </p>
            <h2 className="font-bold text-[18px] text-text-primary mt-0.5 flex items-center gap-2">
              <CalendarClock className="w-5 h-5 text-primary" />
              <span>زمان‌بندی و انتشار</span>
            </h2>
            <p className="text-[12px] text-text-secondary mt-0.5">
              ابتدا اتصال را تست کنید و سپس ریتم انتشار خودکار را به وقت تهران تنظیم نمایید.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTestPublish}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-geo-teal hover:opacity-95 text-on-geo-teal text-[12px] font-bold cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              <span>انتشار تستی هم‌اکنون</span>
            </button>
            <button
              type="button"
              onClick={runQueueNow}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-border bg-canvas hover:border-primary text-[12px] font-bold text-text-primary cursor-pointer whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5 text-primary" />
              <span>ارسال موارد آماده صف</span>
            </button>
          </div>
        </div>

        {testResult && (
          <div className="rounded-xl bg-geo-teal-soft/50 border border-geo-teal/35 p-3.5 flex items-start gap-2.5 text-[13px] text-on-geo-teal-soft font-medium">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{testResult}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Simple Cadence Form */}
          <div className="lg:col-span-7 flex flex-col gap-4 min-w-0">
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
                    <p
                      className={`text-[13px] font-bold ${
                        active ? 'text-primary' : 'text-text-primary'
                      }`}
                    >
                      {opt.label}
                    </p>
                    <p className="text-[11px] text-text-secondary mt-0.5">{opt.desc}</p>
                  </button>
                );
              })}
            </div>

            {publishCadence === 'custom-date' && (
              <JalaliDatePicker
                label="تاریخ انتشار دلخواه (شمسی)"
                value={scheduleDate}
                onChange={setScheduleDate}
              />
            )}

            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
              <label className="flex flex-col gap-1 flex-1">
                <span className="text-[12px] font-bold text-text-primary">
                  ساعت ارسال (به وقت تهران)
                </span>
                <select
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] tabular-nums text-text-primary focus:border-primary focus:outline-none"
                >
                  {settings.scheduleSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      ساعت {toPersianDigits(slot)} به وقت تهران
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={() => openAddQueue(scheduleTime)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[12px] font-bold cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن به صف زمان‌بندی</span>
              </button>
            </div>
          </div>

          {/* Ready Caption Prompt / Preview for Iranian Channels */}
          <div className="lg:col-span-5 rounded-2xl bg-canvas border border-border p-4 flex flex-col gap-3 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-[13px] text-text-primary flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-primary" />
                <span>کپشن آماده کانال‌های ایرانی</span>
              </h3>
              <button
                type="button"
                onClick={() => handleCopyText(channelCaptionPreview, 'کپشن آماده کانال')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary-soft text-primary text-[11px] font-bold cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>کپی کپشن</span>
              </button>
            </div>
            <pre className="whitespace-pre-wrap text-[12px] leading-relaxed text-text-secondary bg-surface border border-border rounded-xl p-3 font-sans">
              {channelCaptionPreview}
            </pre>
            <p className="text-[11px] text-text-muted">
              مناسب ارسال در بله، ایتا، روبیکا، اینستاگرام و کانال‌های فروشگاهی.
            </p>
          </div>
        </div>
      </section>

      {/* Iranian Channels */}
      <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-4">
        <div>
          <h2 className="font-bold text-[16px] text-text-primary">
            کانال‌های فروشگاهی و پیام‌رسان‌های ایرانی
          </h2>
          <p className="text-[12px] text-text-secondary mt-0.5">
            تفکیک کانال‌های ارسال مستقیم و بسته آماده کپی.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {settings.channels.map((ch) => {
            const isDirect = DIRECT_CHANNEL_IDS.has(ch.id);
            return (
              <div
                key={ch.id}
                className="p-4 rounded-xl bg-canvas border border-border flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-[14px] text-text-primary">{ch.name}</h3>
                    <span
                      className={`text-[11px] font-bold shrink-0 ${
                        ch.connected ? 'text-on-geo-teal-soft' : 'text-text-muted'
                      }`}
                    >
                      {ch.connected ? 'متصل' : 'غیرفعال'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1 text-[11px] font-bold">
                    {isDirect ? (
                      <span className="inline-flex items-center gap-1 text-primary">
                        <Send className="w-3 h-3" />
                        ارسال مستقیم
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-violet">
                        <Copy className="w-3 h-3" />
                        بسته آماده کپی
                      </span>
                    )}
                    <span className="text-text-muted">·</span>
                    <span className="text-text-muted truncate font-normal" dir="ltr">
                      {ch.handle}
                    </span>
                  </div>
                  <p className="text-[12px] text-text-secondary mt-2 leading-relaxed">{ch.note}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleChannelConnection(ch.id)}
                  className={`w-full py-2 rounded-lg text-[12px] font-bold transition-colors cursor-pointer ${
                    ch.connected
                      ? 'border border-border bg-surface hover:bg-surface-subtle text-text-secondary'
                      : 'bg-primary-soft text-on-primary-soft hover:bg-primary hover:text-on-primary'
                  }`}
                >
                  {ch.connected ? 'قطع اتصال نمایشی' : 'اتصال کانال'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Queue List */}
      <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-bold text-[16px] text-text-primary flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            <span>صف انتشار و بازخورد ({formatNumber(filteredQueue.length)} مورد)</span>
          </h2>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | QueueStatus)}
            aria-label="فیلتر وضعیت انتشار"
            className="px-3 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="ready">آماده ارسال</option>
            <option value="sending">در حال ارسال</option>
            <option value="published">منتشرشده</option>
            <option value="failed">خطای ارسال</option>
          </select>
        </div>

        {filteredQueue.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border-strong bg-canvas p-8 text-center">
            <p className="text-[14px] text-text-secondary">موردی در صف انتشار با این وضعیت نیست.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredQueue.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-canvas border border-border flex flex-col gap-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-bold text-[14px] text-text-primary">{item.title}</h3>
                    <p className="text-[12px] text-text-secondary mt-0.5 tabular-nums">
                      {item.platform} · {formatJalaliDisplay(item.scheduledDateJalali)} · ساعت{' '}
                      {toPersianDigits(item.scheduledTime)} به وقت تهران · تلاش:{' '}
                      {toPersianDigits(item.attempts)} از {toPersianDigits(item.maxAttempts)}
                    </p>
                    {item.errorMessage && (
                      <p className="text-[12px] text-error mt-1">{item.errorMessage}</p>
                    )}
                    {item.note && !item.errorMessage && (
                      <p className="text-[12px] text-text-muted mt-1">{item.note}</p>
                    )}
                    {item.feedbackNote && (
                      <p className="text-[12px] text-on-geo-teal-soft mt-1">
                        بازخورد ثبت‌شده: {item.feedbackNote}
                      </p>
                    )}
                  </div>
                  <span
                    className={`text-[12px] font-bold shrink-0 ${
                      item.status === 'published'
                        ? 'text-on-geo-teal-soft'
                        : item.status === 'failed'
                          ? 'text-error'
                          : 'text-on-warning-soft'
                    }`}
                  >
                    {statusText(item.status)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-border">
                  {item.status === 'failed' && (
                    <button
                      type="button"
                      onClick={() => retryQueueItem(item.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-on-primary text-[12px] font-medium cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>تلاش مجدد</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setFeedbackTarget(item);
                      setFeedbackText(item.feedbackNote || '');
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-surface text-[12px] font-medium text-text-primary cursor-pointer"
                  >
                    <MessageSquareText className="w-3.5 h-3.5 text-geo-teal" />
                    <span>ثبت بازخورد</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditQueue(item)}
                    title="ویرایش زمان‌بندی"
                    aria-label="ویرایش زمان‌بندی"
                    className="p-1.5 rounded-lg border border-border bg-surface text-text-secondary hover:text-primary cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingQueue(item)}
                    title="حذف از صف"
                    aria-label="حذف از صف"
                    className="p-1.5 rounded-lg border border-border bg-surface text-error hover:bg-error-soft cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <WizardBottomBar
        prevHref="/studio"
        nextHref="/dashboard"
        nextLabel="پایان و بازگشت به داشبورد"
      />

      {/* Quote Inquiry Modal for Custom API Integration */}
      <ServiceQuoteModal
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        initialServiceId="svc-api"
      />

      {/* Add / Edit Queue Modal */}
      <Modal
        open={queueModalOpen}
        onClose={() => setQueueModalOpen(false)}
        title={editingQueue ? 'ویرایش زمان‌بندی انتشار' : 'افزودن مورد جدید به صف انتشار'}
      >
        <form onSubmit={handleSaveQueue} className="flex flex-col gap-3.5">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-text-primary">عنوان محتوا</span>
            <input
              type="text"
              required
              autoFocus
              value={queueForm.title}
              onChange={(e) => setQueueForm({ ...queueForm, title: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[14px] text-text-primary focus:border-primary focus:outline-none"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">کانال مقصد</span>
              <select
                value={queueForm.channelId}
                onChange={(e) =>
                  setQueueForm({ ...queueForm, channelId: e.target.value as PublishChannelId })
                }
                className="px-3 py-2.5 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
              >
                {settings.channels.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-text-primary">ساعت ارسال (تهران)</span>
              <select
                value={queueForm.scheduledTime}
                onChange={(e) => setQueueForm({ ...queueForm, scheduledTime: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] tabular-nums text-text-primary focus:border-primary focus:outline-none"
              >
                {settings.scheduleSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {toPersianDigits(slot)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <JalaliDatePicker
            label="تاریخ انتشار (شمسی)"
            value={queueForm.scheduledDateJalali}
            onChange={(val) => setQueueForm({ ...queueForm, scheduledDateJalali: val })}
          />
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-text-primary">یادداشت</span>
            <input
              type="text"
              value={queueForm.note}
              onChange={(e) => setQueueForm({ ...queueForm, note: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
            />
          </label>
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <button
              type="button"
              onClick={() => setQueueModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-secondary cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-primary text-on-primary text-[13px] font-medium cursor-pointer"
            >
              ذخیره در صف
            </button>
          </div>
        </form>
      </Modal>

      {/* Feedback Modal */}
      <Modal
        open={Boolean(feedbackTarget)}
        onClose={() => setFeedbackTarget(null)}
        title="ثبت بازخورد عملکرد محتوا"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!feedbackTarget) return;
            saveQueueFeedback(feedbackTarget.id, feedbackText.trim());
            setFeedbackTarget(null);
          }}
          className="flex flex-col gap-3.5"
        >
          <p className="text-[13px] font-medium text-text-primary">{feedbackTarget?.title}</p>
          <textarea
            rows={3}
            required
            value={feedbackText}
            onChange={(e) => setFeedbackText(e.target.value)}
            placeholder="مثلاً: نرخ کلیک از کانال بله مناسب بود؛ پیشنهاد می‌شود تصویر مقایسه اضافه شود."
            className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <button
              type="button"
              onClick={() => setFeedbackTarget(null)}
              className="px-4 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-secondary cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-geo-teal text-on-geo-teal text-[13px] font-medium cursor-pointer"
            >
              ثبت بازخورد
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDeleteModal
        open={Boolean(deletingQueue)}
        onClose={() => setDeletingQueue(null)}
        onConfirm={() => deletingQueue && deleteQueueItem(deletingQueue.id)}
        title="تأیید حذف از صف انتشار"
        itemLabel={deletingQueue?.title ?? ''}
      />
    </AppShell>
  );
}
