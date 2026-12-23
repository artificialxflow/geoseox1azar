'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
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
  ShoppingCart,
  Info,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Modal } from '@/components/shared/Modal';
import { ConfirmDeleteModal } from '@/components/shared/ConfirmDeleteModal';
import { JalaliDatePicker } from '@/components/shared/JalaliDatePicker';
import { useApp } from '@/context/AppContext';
import { SERVICE_CATALOG } from '@/data/catalog';
import type { PublishChannelId, QueueItem, QueueStatus } from '@/types';
import { formatJalaliDisplay, formatJalaliKey, getTodayJalaliTehran } from '@/utils/jalali';
import { formatNumber, formatToman, toPersianDigits } from '@/utils/format';

const DIRECT_CHANNEL_IDS = new Set<PublishChannelId>([
  'wordpress',
  'custom-api',
  'bale',
  'eitaa',
  'rubika',
]);

export default function PublishingPage() {
  const router = useRouter();
  const {
    state,
    updatePublishSettings,
    toggleChannelConnection,
    addQueueItem,
    updateQueueItem,
    deleteQueueItem,
    runQueueNow,
    retryQueueItem,
    saveQueueFeedback,
    addCartService,
    notify,
  } = useApp();

  const settings = state.publishSettings;
  const apiService = SERVICE_CATALOG.find((s) => s.id === 'svc-api');
  const [endpointUrl, setEndpointUrl] = useState(settings.endpointUrl);
  const [wpUsername, setWpUsername] = useState(settings.wpUsername || 'admin_geoseox');
  const [wpAppPasswordHint, setWpAppPasswordHint] = useState(
    settings.wpAppPasswordHint || 'xxxx xxxx xxxx 4821'
  );
  const [apiKeyHint, setApiKeyHint] = useState(settings.apiKeyHint || 'gsx_live_••••_92f4');
  const [statusFilter, setStatusFilter] = useState<'all' | QueueStatus>('all');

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

  const timelineSlots = useMemo(() => {
    const slots = settings.scheduleSlots.length > 0 ? settings.scheduleSlots : ['09:00', '14:00', '20:00'];
    return slots.map((slot) => ({
      slot,
      items: state.queue.filter((q) => q.scheduledTime === slot),
    }));
  }, [settings.scheduleSlots, state.queue]);

  const isEmpty = filteredQueue.length === 0;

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

  const handleSaveConnection = (e: React.FormEvent) => {
    e.preventDefault();
    updatePublishSettings({
      endpointUrl: endpointUrl.trim() || settings.endpointUrl,
      wpUsername: wpUsername.trim() || settings.wpUsername,
      wpAppPasswordHint: wpAppPasswordHint.trim() || settings.wpAppPasswordHint,
      apiKeyHint: apiKeyHint.trim() || settings.apiKeyHint,
    });
  };

  const samplePayload = JSON.stringify(
    {
      title: state.studioDoc.title,
      content: state.studioDoc.markdownBody.slice(0, 120) + '...',
      cover_image: `https://${state.projects[state.activeProjectId].domain}/uploads/${state.studioDoc.coverFilename}`,
      meta_title: state.studioDoc.metaTitle,
      meta_description: state.studioDoc.metaDescription,
      llms_summary: state.studioDoc.directAnswer,
    },
    null,
    2
  );

  const handleOrderCustomApi = () => {
    if (!apiService) return;
    addCartService({
      id: apiService.id,
      name: apiService.name,
      description: apiService.shortDesc,
      priceToman: apiService.basePriceToman,
      timeline: apiService.timeline,
    });
    router.push('/cart');
  };

  const handleCopyPayload = async () => {
    try {
      await navigator.clipboard.writeText(samplePayload);
      notify('نمونه ساختار JSON در حافظه کپی شد.', 'success');
    } catch {
      notify('امکان کپی خودکار نبود؛ متن نمونه را انتخاب و کپی کنید.', 'info');
    }
  };

  const statusText = (status: QueueStatus) => {
    if (status === 'published') return 'منتشرشده';
    if (status === 'sending') return 'در حال ارسال';
    if (status === 'failed') return 'خطای ارسال';
    return 'آماده ارسال';
  };

  return (
    <AppShell
      title="اتصال سایت، صف انتشار و کانال‌های ایرانی"
      stepText="گام ۶"
      subtitle="برنامه هفتگی به وقت تهران و تفکیک کانال‌های ارسال مستقیم و بسته آماده کپی"
      headerAction={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openAddQueue()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[12px] font-medium text-text-primary cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-primary" />
            <span>زمان‌بندی جدید</span>
          </button>
          <button
            type="button"
            onClick={runQueueNow}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-geo-teal hover:opacity-95 text-on-geo-teal text-[12px] font-bold cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4" />
            <span>ارسال الان موارد آماده</span>
          </button>
        </div>
      }
    >
      {/* Weekly / Daily Slot Timeline */}
      <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-[16px] text-text-primary flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              <span>خط زمانی و نوبت‌های ارسال روزانه</span>
            </h2>
            <p className="text-[12px] text-text-secondary mt-0.5">
              نوبت‌های ثابت روزانه به وقت تهران — روی «افزودن» هر نوبت کلیک کنید.
            </p>
          </div>
          <span className="text-[12px] font-bold text-on-geo-teal-soft">
            {settings.autoPublishActive ? 'انتشار خودکار فعال' : 'حالت دستی'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {timelineSlots.map(({ slot, items }) => (
            <div
              key={slot}
              className="rounded-2xl bg-canvas border border-border p-4 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-border">
                <div className="flex flex-col">
                  <span className="font-bold text-[17px] text-primary tabular-nums">
                    ساعت {toPersianDigits(slot)}
                  </span>
                  <span className="text-[11px] text-text-muted">به وقت تهران</span>
                </div>
                <button
                  type="button"
                  onClick={() => openAddQueue(slot)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface border border-border hover:border-primary text-[11px] font-bold text-primary cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>افزودن</span>
                </button>
              </div>

              {items.length === 0 ? (
                <p className="text-[12px] text-text-muted py-3 text-center">
                  این نوبت فعلاً خالی است.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {items.map((item) => {
                    const isDirect = DIRECT_CHANNEL_IDS.has(item.channelId);
                    return (
                      <div
                        key={item.id}
                        className="p-3 rounded-xl bg-surface border border-border flex flex-col gap-1"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className={isDirect ? 'text-on-geo-teal-soft font-bold' : 'text-violet font-bold'}>
                            {isDirect ? 'ارسال مستقیم' : 'بسته آماده کپی'}
                          </span>
                          <span
                            className={
                              item.status === 'published'
                                ? 'text-on-geo-teal-soft'
                                : item.status === 'failed'
                                  ? 'text-error font-bold'
                                  : 'text-text-muted'
                            }
                          >
                            {statusText(item.status)}
                          </span>
                        </div>
                        <p className="font-bold text-[13px] text-text-primary leading-snug line-clamp-2">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-text-secondary tabular-nums">
                          {item.platform} · {formatJalaliDisplay(item.scheduledDateJalali)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Dual Mode Site Connection Settings */}
      <form
        onSubmit={handleSaveConnection}
        className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-[16px] text-text-primary">تنظیمات اتصال سایت شما</h2>
            <p className="text-[12px] text-text-secondary mt-0.5">
              یکی از دو روش «وردپرس و ووکامرس» یا «سایت اختصاصی (رابط API)» را انتخاب کنید.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-[13px] text-text-primary cursor-pointer">
            <input
              type="checkbox"
              checked={settings.autoPublishActive}
              onChange={(e) =>
                updatePublishSettings({ autoPublishActive: e.target.checked })
              }
              className="w-4 h-4 accent-geo-teal"
            />
            <span>انتشار خودکار فعال باشد</span>
          </label>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="tablist" aria-label="حالت اتصال سایت">
          <button
            type="button"
            role="tab"
            aria-selected={settings.connectionType === 'wordpress'}
            onClick={() => updatePublishSettings({ connectionType: 'wordpress' })}
            className={`p-3.5 rounded-xl border text-right flex items-center gap-3 transition-colors cursor-pointer ${
              settings.connectionType === 'wordpress'
                ? 'bg-primary-soft border-primary'
                : 'bg-canvas border-border hover:border-border-strong'
            }`}
          >
            <span className="w-10 h-10 rounded-xl bg-surface border border-border flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5 text-primary" />
            </span>
            <div>
              <p className="font-bold text-[14px] text-text-primary">وردپرس و ووکامرس</p>
              <p className="text-[11px] text-text-secondary mt-0.5">
                اتصال سریع با رمز عبور اپلیکیشن
              </p>
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={settings.connectionType === 'custom-api'}
            onClick={() => updatePublishSettings({ connectionType: 'custom-api' })}
            className={`p-3.5 rounded-xl border text-right flex items-center gap-3 transition-colors cursor-pointer ${
              settings.connectionType === 'custom-api'
                ? 'bg-geo-teal-soft/60 border-geo-teal'
                : 'bg-canvas border-border hover:border-border-strong'
            }`}
          >
            <span className="w-10 h-10 rounded-xl bg-surface border border-border flex items-center justify-center shrink-0">
              <Code2 className="w-5 h-5 text-geo-teal" />
            </span>
            <div>
              <p className="font-bold text-[14px] text-text-primary">سایت اختصاصی (رابط API)</p>
              <p className="text-[11px] text-text-secondary mt-0.5">
                ارسال ساختاریافته JSON یا سفارش اتصال به تیم فنی
              </p>
            </div>
          </button>
        </div>

        {/* Mode 1: WordPress & WooCommerce */}
        {settings.connectionType === 'wordpress' ? (
          <div className="flex flex-col gap-4">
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
                <strong className="text-text-primary">راهنمای سریع ساخت رمز عبور اپلیکیشن:</strong>{' '}
                در پیشخوان وردپرس به مسیر «کاربران ← شناسنامه شما ← رمزهای عبور اپلیکیشن» بروید، نام{' '}
                <strong className="text-text-primary">GeoSEOx</strong> را وارد کنید و رمز ساخته شده را اینجا قرار دهید.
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
          </div>
        ) : (
          /* Mode 2: Custom Site API */
          <div className="flex flex-col gap-4">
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
                  type="text"
                  dir="ltr"
                  value={apiKeyHint}
                  onChange={(e) => setApiKeyHint(e.target.value)}
                  placeholder="gsx_live_..."
                  className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
                />
              </label>
            </div>

            <div className="rounded-xl bg-canvas border border-border p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-bold text-text-primary">
                  نمونه بسته داده ارسالی (JSON)
                </span>
                <button
                  type="button"
                  onClick={handleCopyPayload}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border bg-surface text-[11px] font-bold text-text-secondary hover:text-primary cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>کپی نمونه</span>
                </button>
              </div>
              <pre
                dir="ltr"
                className="text-left text-[11px] leading-relaxed p-3 rounded-lg bg-surface border border-border overflow-x-auto text-text-primary font-mono"
              >
                {samplePayload}
              </pre>
            </div>

            {/* Prominent Done-For-You Custom API Card */}
            <div className="rounded-2xl bg-gradient-to-l from-primary-soft via-surface to-geo-teal-soft/45 border border-primary/30 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="min-w-0">
                <h3 className="font-bold text-[15px] text-text-primary">
                  ساخت اتصال اختصاصی توسط تیم ما
                </h3>
                <p className="text-[12px] text-text-secondary mt-1 leading-relaxed">
                  اگر تیم فنی ندارید، اتصال امن سایت اختصاصی یا فروشگاه شما را ظرف ۱۰ روز کاری به‌صورت کامل پیاده‌سازی و تست می‌کنیم.
                </p>
                <p className="text-[13px] font-bold text-primary mt-2 tabular-nums">
                  برآورد هزینه: {formatToman(apiService?.basePriceToman ?? 18000000)}
                </p>
              </div>
              <button
                type="button"
                onClick={handleOrderCustomApi}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-geo-teal hover:opacity-95 text-on-geo-teal text-[13px] font-bold shrink-0 cursor-pointer whitespace-nowrap"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>افزودن به سبد خرید و سفارش</span>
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
          </div>
        )}
      </form>

      {/* Iranian Channels with Direct vs Copy Package separation */}
      <section className="bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col gap-4">
        <div>
          <h2 className="font-bold text-[16px] text-text-primary">
            کانال‌های فروشگاهی و پیام‌رسان‌های ایرانی
          </h2>
          <p className="text-[12px] text-text-secondary mt-0.5">
            کانال‌ها به دو گروه «ارسال مستقیم» و «بسته آماده کپی» تفکیک شده‌اند.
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
          <h2 className="font-bold text-[16px] text-text-primary">
            صف انتشار و بازخورد ({formatNumber(filteredQueue.length)} مورد)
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

        {isEmpty ? (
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
            placeholder="مثلاً: نرخ کلیک از کانال بله مناسب بود؛ پیشنهاد می‌شود عکس جدول مقایسه اضافه شود."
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
