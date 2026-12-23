'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEMO_ADMIN_USER, INITIAL_SEED_STATE } from '@/data/seed';
import type {
  AdminCustomer,
  AppState,
  AuthUser,
  BrandBook,
  KeywordItem,
  ProjectId,
  PublishChannelId,
  PublishSettings,
  QueueItem,
  ServiceOrder,
  SiteType,
  StudioDocument,
  TeamMember,
  ToastMessage,
  TopicFolder,
  TopicItem,
} from '@/types';
import { formatJalaliKey, getCurrentTehranTimeText, getTodayJalaliTehran } from '@/utils/jalali';

const STORAGE_KEY = 'geoseox_nextjs_proto_v2';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ک';
  if (parts.length === 1) return parts[0].slice(0, 2);
  return `${parts[0][0]}‌${parts[1][0]}`;
}

export interface AppContextValue {
  state: AppState;
  hydrated: boolean;
  toasts: ToastMessage[];
  notify: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;

  // Auth simulation
  login: (email: string, fullName?: string) => void;
  register: (fullName: string, email: string) => void;
  loginDemo: () => void;
  logout: () => void;

  // Project & Setup (Steps 1 & 2)
  switchProject: (projectId: ProjectId) => void;
  updateSiteType: (siteType: SiteType) => void;
  updateBrandBook: (brandBook: BrandBook) => void;

  // Keywords & GSC (Step 3)
  addKeyword: (item: Omit<KeywordItem, 'id'>) => void;
  updateKeyword: (id: string, patch: Partial<Omit<KeywordItem, 'id'>>) => void;
  deleteKeyword: (id: string) => void;
  toggleKeywordSelect: (id: string) => void;
  syncSearchConsole: () => void;

  // Folders & Clusters (Step 4)
  addFolder: (folder: Omit<TopicFolder, 'id' | 'items'>) => void;
  updateFolder: (id: string, patch: Partial<Omit<TopicFolder, 'id' | 'items'>>) => void;
  deleteFolder: (id: string) => void;
  addTopicItem: (folderId: string, item: Omit<TopicItem, 'id'>) => void;
  updateTopicItem: (folderId: string, itemId: string, patch: Partial<Omit<TopicItem, 'id'>>) => void;
  deleteTopicItem: (folderId: string, itemId: string) => void;

  // Studio (Step 5)
  updateStudioDoc: (patch: Partial<StudioDocument>) => void;
  loadTopicIntoStudio: (title: string, folderPath?: string) => void;
  saveStudioToQueue: (scheduledDateJalali?: string, scheduledTime?: string) => void;
  publishStudioNow: () => void;

  // Publishing (Step 6)
  updatePublishSettings: (patch: Partial<PublishSettings>) => void;
  toggleChannelConnection: (channelId: PublishChannelId) => void;
  addQueueItem: (item: Omit<QueueItem, 'id'>) => void;
  updateQueueItem: (id: string, patch: Partial<Omit<QueueItem, 'id'>>) => void;
  deleteQueueItem: (id: string) => void;
  runQueueNow: () => void;
  retryQueueItem: (id: string) => void;
  saveQueueFeedback: (id: string, feedbackNote: string) => void;

  // Services & Orders
  addOrder: (
    order: Omit<ServiceOrder, 'id' | 'code' | 'status' | 'deliveryLabel' | 'createdAtJalali'>
  ) => ServiceOrder;
  updateOrder: (id: string, patch: Partial<Omit<ServiceOrder, 'id'>>) => void;
  deleteOrder: (id: string) => void;
  approveOrder: (id: string) => void;

  // Admin Customers
  addCustomer: (customer: Omit<AdminCustomer, 'id'>) => void;
  updateCustomer: (id: string, patch: Partial<Omit<AdminCustomer, 'id'>>) => void;
  deleteCustomer: (id: string) => void;

  // Admin Team
  addTeamMember: (member: Omit<TeamMember, 'id' | 'initials'>) => void;
  updateTeamMember: (
    id: string,
    patch: Partial<Omit<TeamMember, 'id'>>
  ) => { ok: boolean; error?: string };
  deleteTeamMember: (id: string) => { ok: boolean; error?: string };
}

export const LAST_ADMIN_ERROR = 'حداقل یک مدیر کل فعال باید در سیستم باقی بماند.';

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(INITIAL_SEED_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AppState>;
        setState((prev) => ({
          ...prev,
          ...parsed,
          projects: { ...prev.projects, ...(parsed.projects ?? {}) },
          brandBooks: { ...prev.brandBooks, ...(parsed.brandBooks ?? {}) },
          publishSettings: {
            ...prev.publishSettings,
            ...(parsed.publishSettings ?? {}),
            channels: parsed.publishSettings?.channels ?? prev.publishSettings.channels,
          },
        }));
      }
    } catch {
      // Ignore corrupt storage entries and fall back to seed
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = makeId('toast');
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const pushActivity = useCallback((prev: AppState, text: string) => {
    const todayKey = formatJalaliKey(getTodayJalaliTehran());
    return [
      {
        id: makeId('act'),
        text,
        timeAgo: 'همین لحظه',
        createdAtJalali: todayKey,
      },
      ...prev.activities.slice(0, 11),
    ];
  }, []);

  const resetDemoData = useCallback(() => {
    setState(INITIAL_SEED_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    notify('داده‌های نمونه با موفقیت بازنشانی شدند.', 'info');
  }, [notify]);

  // Auth
  const login = useCallback(
    (email: string, fullName?: string) => {
      const normalizedEmail = email.trim().toLowerCase();
      const matchedAdmin = state.team.find(
        (tm) =>
          tm.email.trim().toLowerCase() === normalizedEmail &&
          tm.accessLevel === 'مدیر کل' &&
          tm.isActive
      );
      const user: AuthUser = {
        id: makeId('usr'),
        fullName:
          fullName?.trim() ||
          matchedAdmin?.name ||
          email.split('@')[0] ||
          'کاربر جئوسئوایکس',
        email: email.trim(),
        role: matchedAdmin ? 'ADMIN' : 'USER',
      };
      setState((prev) => ({
        ...prev,
        authUser: user,
        activities: pushActivity(prev, `ورود کاربر «${user.fullName}» به فضای کاری.`),
      }));
      notify(`خوش آمدید، ${user.fullName}.`);
    },
    [notify, pushActivity, state.team]
  );

  const register = useCallback(
    (fullName: string, email: string) => {
      const user: AuthUser = {
        id: makeId('usr'),
        fullName: fullName.trim(),
        email: email.trim(),
        role: 'USER',
      };
      setState((prev) => ({
        ...prev,
        authUser: user,
        activities: pushActivity(prev, `ثبت‌نام حساب جدید برای «${user.fullName}».`),
      }));
      notify('حساب کاربری شما با موفقیت ساخته شد.');
    },
    [notify, pushActivity]
  );

  const loginDemo = useCallback(() => {
    setState((prev) => ({
      ...prev,
      authUser: DEMO_ADMIN_USER,
    }));
    notify('ورود با حساب دمو مدیر کل (علی محمدی) انجام شد.');
  }, [notify]);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, authUser: null }));
    notify('از حساب کاربری خارج شدید.', 'info');
  }, [notify]);

  // Project & Setup
  const switchProject = useCallback(
    (projectId: ProjectId) => {
      setState((prev) => ({ ...prev, activeProjectId: projectId }));
      const targetName =
        projectId === 'laptopmarket' ? 'لپ‌تاپ‌مارکت' : 'مجله راهنمای خرید فناوری';
      notify(`پروژه فعال به «${targetName}» تغییر یافت.`, 'info');
    },
    [notify]
  );

  const updateSiteType = useCallback(
    (siteType: SiteType) => {
      setState((prev) => {
        const pid = prev.activeProjectId;
        return {
          ...prev,
          projects: {
            ...prev.projects,
            [pid]: { ...prev.projects[pid], siteType },
          },
          activities: pushActivity(prev, `تغییر نوع سایت پروژه به «${siteType}».`),
        };
      });
      notify(`نوع سایت به «${siteType}» به‌روزرسانی شد.`);
    },
    [notify, pushActivity]
  );

  const updateBrandBook = useCallback(
    (brandBook: BrandBook) => {
      setState((prev) => {
        const pid = prev.activeProjectId;
        return {
          ...prev,
          brandBooks: {
            ...prev.brandBooks,
            [pid]: brandBook,
          },
          activities: pushActivity(prev, `ذخیره تغییرات کتابچه برند «${prev.projects[pid].name}».`),
        };
      });
      notify('کتابچه برند با موفقیت ذخیره شد.');
    },
    [notify, pushActivity]
  );

  // Keywords CRUD
  const addKeyword = useCallback(
    (item: Omit<KeywordItem, 'id'>) => {
      const next: KeywordItem = { ...item, id: makeId('kw') };
      setState((prev) => ({
        ...prev,
        keywords: [next, ...prev.keywords],
        activities: pushActivity(prev, `افزودن کلیدواژه جدید «${item.keyword}».`),
      }));
      notify('کلیدواژه جدید با موفقیت افزوده شد.');
    },
    [notify, pushActivity]
  );

  const updateKeyword = useCallback(
    (id: string, patch: Partial<Omit<KeywordItem, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        keywords: prev.keywords.map((kw) => (kw.id === id ? { ...kw, ...patch } : kw)),
      }));
      notify('اطلاعات کلیدواژه ویرایش شد.');
    },
    [notify]
  );

  const deleteKeyword = useCallback(
    (id: string) => {
      setState((prev) => {
        const target = prev.keywords.find((kw) => kw.id === id);
        return {
          ...prev,
          keywords: prev.keywords.filter((kw) => kw.id !== id),
          activities: target
            ? pushActivity(prev, `حذف کلیدواژه «${target.keyword}».`)
            : prev.activities,
        };
      });
      notify('کلیدواژه با موفقیت حذف شد.', 'info');
    },
    [notify, pushActivity]
  );

  const toggleKeywordSelect = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      keywords: prev.keywords.map((kw) =>
        kw.id === id ? { ...kw, selected: !kw.selected } : kw
      ),
    }));
  }, []);

  const syncSearchConsole = useCallback(() => {
    const syncText = getCurrentTehranTimeText();
    setState((prev) => ({
      ...prev,
      lastSyncTime: syncText,
      activities: pushActivity(
        prev,
        `همگام‌سازی سرچ کنسول گوگل برای «${prev.projects[prev.activeProjectId].name}».`
      ),
    }));
    notify('داده‌های سرچ کنسول گوگل با موفقیت همگام‌سازی شد.');
  }, [notify, pushActivity]);

  // Folders & Topic Clusters CRUD
  const addFolder = useCallback(
    (folder: Omit<TopicFolder, 'id' | 'items'>) => {
      const next: TopicFolder = { ...folder, id: makeId('fld'), items: [] };
      setState((prev) => ({
        ...prev,
        folders: [next, ...prev.folders],
        activities: pushActivity(prev, `ایجاد پوشه موضوعی جدید «${folder.title}».`),
      }));
      notify('پوشه موضوعی جدید ایجاد شد.');
    },
    [notify, pushActivity]
  );

  const updateFolder = useCallback(
    (id: string, patch: Partial<Omit<TopicFolder, 'id' | 'items'>>) => {
      setState((prev) => ({
        ...prev,
        folders: prev.folders.map((f) => (f.id === id ? { ...f, ...patch } : f)),
      }));
      notify('پوشه موضوعی با موفقیت ویرایش شد.');
    },
    [notify]
  );

  const deleteFolder = useCallback(
    (id: string) => {
      setState((prev) => {
        const target = prev.folders.find((f) => f.id === id);
        return {
          ...prev,
          folders: prev.folders.filter((f) => f.id !== id),
          activities: target
            ? pushActivity(prev, `حذف پوشه موضوعی «${target.title}».`)
            : prev.activities,
        };
      });
      notify('پوشه موضوعی حذف شد.', 'info');
    },
    [notify, pushActivity]
  );

  const addTopicItem = useCallback(
    (folderId: string, item: Omit<TopicItem, 'id'>) => {
      const next: TopicItem = { ...item, id: makeId('top') };
      setState((prev) => ({
        ...prev,
        folders: prev.folders.map((f) =>
          f.id === folderId
            ? {
                ...f,
                pagesCount: f.pagesCount + 1,
                items: [next, ...f.items],
              }
            : f
        ),
        activities: pushActivity(prev, `افزودن عنوان «${item.title}» به درخت موضوعی.`),
      }));
      notify('عنوان جدید به پوشه افزوده شد.');
    },
    [notify, pushActivity]
  );

  const updateTopicItem = useCallback(
    (folderId: string, itemId: string, patch: Partial<Omit<TopicItem, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        folders: prev.folders.map((f) =>
          f.id === folderId
            ? {
                ...f,
                items: f.items.map((it) => (it.id === itemId ? { ...it, ...patch } : it)),
              }
            : f
        ),
      }));
      notify('عنوان خوشه به‌روزرسانی شد.');
    },
    [notify]
  );

  const deleteTopicItem = useCallback(
    (folderId: string, itemId: string) => {
      setState((prev) => ({
        ...prev,
        folders: prev.folders.map((f) =>
          f.id === folderId
            ? {
                ...f,
                pagesCount: Math.max(0, f.pagesCount - 1),
                items: f.items.filter((it) => it.id !== itemId),
              }
            : f
        ),
      }));
      notify('عنوان از پوشه حذف شد.', 'info');
    },
    [notify]
  );

  // Studio
  const updateStudioDoc = useCallback((patch: Partial<StudioDocument>) => {
    setState((prev) => ({
      ...prev,
      studioDoc: {
        ...prev.studioDoc,
        ...patch,
        lastSavedText: 'همین لحظه ذخیره شد',
      },
    }));
  }, []);

  const loadTopicIntoStudio = useCallback(
    (title: string, folderPath?: string) => {
      setState((prev) => ({
        ...prev,
        studioDoc: {
          ...prev.studioDoc,
          id: makeId('doc'),
          title,
          folderPath: folderPath || prev.studioDoc.folderPath,
          lastSavedText: 'بارگذاری‌شده از درخت موضوعی',
        },
      }));
      notify(`موضوع «${title}» در استودیو بارگذاری شد.`, 'info');
    },
    [notify]
  );

  const saveStudioToQueue = useCallback(
    (scheduledDateJalali?: string, scheduledTime?: string) => {
      const todayKey = scheduledDateJalali || formatJalaliKey(getTodayJalaliTehran());
      setState((prev) => {
        const nextItem: QueueItem = {
          id: makeId('q'),
          title: prev.studioDoc.title,
          channelId: prev.publishSettings.connectionType,
          platform:
            prev.publishSettings.connectionType === 'wordpress'
              ? 'وردپرس و ووکامرس'
              : 'درگاه اتصال اختصاصی',
          scheduledDateJalali: todayKey,
          scheduledTime: scheduledTime || prev.publishSettings.scheduleSlots[0] || '20:00',
          status: 'ready',
          attempts: 0,
          maxAttempts: 3,
          note: 'افزوده‌شده از استودیوی تولید محتوا',
        };
        return {
          ...prev,
          queue: [nextItem, ...prev.queue],
          activities: pushActivity(prev, `افزودن مقاله «${nextItem.title}» به صف انتشار.`),
        };
      });
      notify('مقاله با موفقیت در صف انتشار زمان‌بندی شد.');
    },
    [notify, pushActivity]
  );

  const publishStudioNow = useCallback(() => {
    const todayKey = formatJalaliKey(getTodayJalaliTehran());
    setState((prev) => {
      const pid = prev.activeProjectId;
      const proj = prev.projects[pid];
      const slug = prev.studioDoc.slug || 'new-article';
      const nextItem: QueueItem = {
        id: makeId('q'),
        title: prev.studioDoc.title,
        channelId: prev.publishSettings.connectionType,
        platform:
          prev.publishSettings.connectionType === 'wordpress'
            ? 'وردپرس و ووکامرس'
            : 'درگاه اتصال اختصاصی',
        scheduledDateJalali: todayKey,
        scheduledTime: 'همین لحظه',
        status: 'published',
        attempts: 1,
        maxAttempts: 3,
        targetUrl: `https://${proj.domain}/blog/${slug}`,
      };
      return {
        ...prev,
        projects: {
          ...prev.projects,
          [pid]: {
            ...proj,
            quotaUsed: Math.min(proj.quotaUsed + 1, proj.quotaTotal),
          },
        },
        queue: [nextItem, ...prev.queue],
        activities: pushActivity(prev, `انتشار فوری مقاله «${nextItem.title}» روی ${proj.domain}.`),
      };
    });
    notify('مقاله با موفقیت روی سایت منتشر شد.');
  }, [notify, pushActivity]);

  // Publishing & Queue
  const updatePublishSettings = useCallback(
    (patch: Partial<PublishSettings>) => {
      setState((prev) => ({
        ...prev,
        publishSettings: { ...prev.publishSettings, ...patch },
      }));
      notify('تنظیمات اتصال و زمان‌بندی ذخیره شد.');
    },
    [notify]
  );

  const toggleChannelConnection = useCallback(
    (channelId: PublishChannelId) => {
      setState((prev) => {
        const channels = prev.publishSettings.channels.map((ch) =>
          ch.id === channelId ? { ...ch, connected: !ch.connected } : ch
        );
        return {
          ...prev,
          publishSettings: { ...prev.publishSettings, channels },
        };
      });
      notify('وضعیت اتصال کانال به‌روزرسانی شد.', 'info');
    },
    [notify]
  );

  const addQueueItem = useCallback(
    (item: Omit<QueueItem, 'id'>) => {
      setState((prev) => ({
        ...prev,
        queue: [{ ...item, id: makeId('q') }, ...prev.queue],
        activities: pushActivity(prev, `زمان‌بندی انتشار «${item.title}» در ${item.platform}.`),
      }));
      notify('مورد جدید به صف انتشار اضافه شد.');
    },
    [notify, pushActivity]
  );

  const updateQueueItem = useCallback(
    (id: string, patch: Partial<Omit<QueueItem, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        queue: prev.queue.map((q) => (q.id === id ? { ...q, ...patch } : q)),
      }));
      notify('زمان‌بندی انتشار ویرایش شد.');
    },
    [notify]
  );

  const deleteQueueItem = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        queue: prev.queue.filter((q) => q.id !== id),
      }));
      notify('مورد از صف انتشار حذف شد.', 'info');
    },
    [notify]
  );

  const runQueueNow = useCallback(() => {
    setState((prev) => {
      const domain = prev.projects[prev.activeProjectId].domain;
      const nextQueue = prev.queue.map((q) =>
        q.status === 'ready' || q.status === 'sending'
          ? {
              ...q,
              status: 'published' as const,
              attempts: Math.max(1, q.attempts),
              note: undefined,
              targetUrl: `https://${domain}/blog/${q.id}`,
            }
          : q
      );
      return {
        ...prev,
        queue: nextQueue,
        activities: pushActivity(prev, 'اجرای دستی صف انتشار با موفقیت انجام شد.'),
      };
    });
    notify('صف انتشار اجرا شد و موارد آماده منتشر شدند.');
  }, [notify, pushActivity]);

  const retryQueueItem = useCallback(
    (id: string) => {
      setState((prev) => {
        const domain = prev.projects[prev.activeProjectId].domain;
        return {
          ...prev,
          queue: prev.queue.map((q) =>
            q.id === id
              ? {
                  ...q,
                  status: 'published' as const,
                  attempts: Math.min(q.maxAttempts, q.attempts + 1),
                  errorMessage: undefined,
                  targetUrl: `https://${domain}/blog/${q.id}`,
                }
              : q
          ),
        };
      });
      notify('ارسال مجدد با موفقیت انجام شد.');
    },
    [notify]
  );

  const saveQueueFeedback = useCallback(
    (id: string, feedbackNote: string) => {
      setState((prev) => ({
        ...prev,
        queue: prev.queue.map((q) => (q.id === id ? { ...q, feedbackNote } : q)),
        activities: pushActivity(prev, 'ثبت بازخورد عملکرد برای محتوای منتشرشده.'),
      }));
      notify('بازخورد با موفقیت ثبت شد.');
    },
    [notify, pushActivity]
  );

  // Orders CRUD
  const addOrder = useCallback(
    (
      order: Omit<ServiceOrder, 'id' | 'code' | 'status' | 'deliveryLabel' | 'createdAtJalali'>
    ): ServiceOrder => {
      const todayKey = formatJalaliKey(getTodayJalaliTehran());
      const created: ServiceOrder = {
        ...order,
        id: makeId('ord'),
        code: `GSX-1405-${Math.floor(10 + Math.random() * 89)}`,
        status: 'pending',
        deliveryLabel: 'در انتظار بررسی اولیه',
        createdAtJalali: todayKey,
      };
      setState((prev) => ({
        ...prev,
        orders: [created, ...prev.orders],
        activities: pushActivity(
          prev,
          `ثبت سفارش جدید «${created.serviceName}» توسط ${created.brandName}.`
        ),
      }));
      notify(`سفارش شما با کد ${created.code} ثبت شد.`);
      return created;
    },
    [notify, pushActivity]
  );

  const updateOrder = useCallback(
    (id: string, patch: Partial<Omit<ServiceOrder, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((ord) => (ord.id === id ? { ...ord, ...patch } : ord)),
      }));
      notify('اطلاعات سفارش با موفقیت ویرایش شد.');
    },
    [notify]
  );

  const deleteOrder = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.filter((ord) => ord.id !== id),
      }));
      notify('سفارش حذف شد.', 'info');
    },
    [notify]
  );

  const approveOrder = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((ord) =>
          ord.id === id
            ? {
                ...ord,
                status: 'approved',
                deliveryLabel: 'تأیید‌شده — در حال اجرا',
              }
            : ord
        ),
        activities: pushActivity(prev, 'تأیید سفارش خدمات اختصاصی و صدور پیش‌فاکتور.'),
      }));
      notify('سفارش تأیید شد و پیش‌فاکتور صادر گردید.');
    },
    [notify, pushActivity]
  );

  // Admin Customers CRUD
  const addCustomer = useCallback(
    (customer: Omit<AdminCustomer, 'id'>) => {
      setState((prev) => ({
        ...prev,
        customers: [{ ...customer, id: makeId('cust') }, ...prev.customers],
        activities: pushActivity(prev, `افزودن مشتری جدید «${customer.brand}».`),
      }));
      notify('مشتری جدید با موفقیت افزوده شد.');
    },
    [notify, pushActivity]
  );

  const updateCustomer = useCallback(
    (id: string, patch: Partial<Omit<AdminCustomer, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        customers: prev.customers.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      }));
      notify('اطلاعات مشتری ویرایش شد.');
    },
    [notify]
  );

  const deleteCustomer = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        customers: prev.customers.filter((c) => c.id !== id),
      }));
      notify('مشتری از فهرست حذف شد.', 'info');
    },
    [notify]
  );

  // Admin Team CRUD
  const addTeamMember = useCallback(
    (member: Omit<TeamMember, 'id' | 'initials'>) => {
      setState((prev) => ({
        ...prev,
        team: [
          {
            ...member,
            id: makeId('tm'),
            initials: makeInitials(member.name),
          },
          ...prev.team,
        ],
        activities: pushActivity(prev, `افزودن همکار جدید «${member.name}» با نقش ${member.accessLevel}.`),
      }));
      notify('همکار جدید به تیم افزوده شد.');
    },
    [notify, pushActivity]
  );

  const updateTeamMember = useCallback(
    (id: string, patch: Partial<Omit<TeamMember, 'id'>>) => {
      const target = state.team.find((tm) => tm.id === id);
      if (!target) {
        return { ok: false, error: 'همکار مورد نظر یافت نشد.' };
      }

      const activeAdmins = state.team.filter(
        (tm) => tm.accessLevel === 'مدیر کل' && tm.isActive
      );
      const isTargetActiveAdmin = target.accessLevel === 'مدیر کل' && target.isActive;
      const nextLevel = patch.accessLevel ?? target.accessLevel;
      const nextActive = patch.isActive ?? target.isActive;

      if (
        isTargetActiveAdmin &&
        activeAdmins.length <= 1 &&
        (nextLevel !== 'مدیر کل' || !nextActive)
      ) {
        notify(LAST_ADMIN_ERROR, 'error');
        return { ok: false, error: LAST_ADMIN_ERROR };
      }

      setState((prev) => ({
        ...prev,
        team: prev.team.map((tm) =>
          tm.id === id
            ? {
                ...tm,
                ...patch,
                initials: patch.name ? makeInitials(patch.name) : tm.initials,
              }
            : tm
        ),
        activities: pushActivity(prev, `ویرایش دسترسی یا اطلاعات «${patch.name ?? target.name}».`),
      }));
      notify('اطلاعات همکار ویرایش شد.');
      return { ok: true };
    },
    [notify, pushActivity, state.team]
  );

  const deleteTeamMember = useCallback(
    (id: string) => {
      const target = state.team.find((tm) => tm.id === id);
      if (!target) {
        return { ok: false, error: 'همکار مورد نظر یافت نشد.' };
      }

      const activeAdmins = state.team.filter(
        (tm) => tm.accessLevel === 'مدیر کل' && tm.isActive
      );
      if (target.accessLevel === 'مدیر کل' && target.isActive && activeAdmins.length <= 1) {
        notify(LAST_ADMIN_ERROR, 'error');
        return { ok: false, error: LAST_ADMIN_ERROR };
      }

      setState((prev) => ({
        ...prev,
        team: prev.team.filter((tm) => tm.id !== id),
        activities: pushActivity(prev, `حذف همکار «${target.name}» از تیم.`),
      }));
      notify('همکار از تیم حذف شد.', 'info');
      return { ok: true };
    },
    [notify, pushActivity, state.team]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      hydrated,
      toasts,
      notify,
      dismissToast,
      resetDemoData,
      login,
      register,
      loginDemo,
      logout,
      switchProject,
      updateSiteType,
      updateBrandBook,
      addKeyword,
      updateKeyword,
      deleteKeyword,
      toggleKeywordSelect,
      syncSearchConsole,
      addFolder,
      updateFolder,
      deleteFolder,
      addTopicItem,
      updateTopicItem,
      deleteTopicItem,
      updateStudioDoc,
      loadTopicIntoStudio,
      saveStudioToQueue,
      publishStudioNow,
      updatePublishSettings,
      toggleChannelConnection,
      addQueueItem,
      updateQueueItem,
      deleteQueueItem,
      runQueueNow,
      retryQueueItem,
      saveQueueFeedback,
      addOrder,
      updateOrder,
      deleteOrder,
      approveOrder,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      addTeamMember,
      updateTeamMember,
      deleteTeamMember,
    }),
    [
      state,
      hydrated,
      toasts,
      notify,
      dismissToast,
      resetDemoData,
      login,
      register,
      loginDemo,
      logout,
      switchProject,
      updateSiteType,
      updateBrandBook,
      addKeyword,
      updateKeyword,
      deleteKeyword,
      toggleKeywordSelect,
      syncSearchConsole,
      addFolder,
      updateFolder,
      deleteFolder,
      addTopicItem,
      updateTopicItem,
      deleteTopicItem,
      updateStudioDoc,
      loadTopicIntoStudio,
      saveStudioToQueue,
      publishStudioNow,
      updatePublishSettings,
      toggleChannelConnection,
      addQueueItem,
      updateQueueItem,
      deleteQueueItem,
      runQueueNow,
      retryQueueItem,
      saveQueueFeedback,
      addOrder,
      updateOrder,
      deleteOrder,
      approveOrder,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      addTeamMember,
      updateTeamMember,
      deleteTeamMember,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp باید داخل AppProvider فراخوانی شود.');
  return ctx;
}
