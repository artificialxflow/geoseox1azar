export type ProjectId = 'laptopmarket' | 'techguide';

export type SiteType = 'فروشگاهی' | 'محتوایی' | 'شرکتی';

export type UserRole = 'USER' | 'ADMIN' | 'SEO_EDITOR' | 'TECH_SUPPORT';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  isDemo?: boolean;
}

export interface ProjectInfo {
  id: ProjectId;
  name: string;
  domain: string;
  shortCode: string;
  siteType: SiteType;
  pagesSynced: number;
  quotaUsed: number;
  quotaTotal: number;
  wpEndpoint: string;
}

export interface BrandBook {
  siteName: string;
  siteDescription: string;
  tone: string;
  audience: string;
  advantages: string;
  redLines: string;
}

export type KeywordIntent = 'اطلاعاتی' | 'تجاری' | 'تراکنشی';
export type KeywordSource = 'google' | 'gsc' | 'manual';
export type KeywordStatus = 'خوشه‌بندی‌شده' | 'تولیدشده' | 'در انتظار تحلیل' | 'نیاز به محتوا';

export interface KeywordItem {
  id: string;
  keyword: string;
  volume: number;
  difficulty: number;
  intent: KeywordIntent;
  category: string;
  status: KeywordStatus;
  selected: boolean;
  source: KeywordSource;
}

export interface GscOpportunity {
  id: string;
  query: string;
  impressions: number;
  clicks: number;
  avgPosition: number;
  suggestion: string;
  suggestionLevel: 'violet' | 'teal';
}

export type CoverageLevel = 'strong' | 'medium' | 'warning';
export type TopicItemType = 'pillar' | 'cluster';
export type TopicItemStatus = 'published' | 'needs-content' | 'draft';

export interface TopicItem {
  id: string;
  type: TopicItemType;
  title: string;
  status: TopicItemStatus;
  targetUrl?: string;
}

export interface TopicFolder {
  id: string;
  title: string;
  parentCategory: string;
  coverageLabel: string;
  coverageLevel: CoverageLevel;
  keywordsCount: number;
  pagesCount: number;
  summary: string;
  items: TopicItem[];
}

export interface StudioHeading {
  id: string;
  text: string;
  checked: boolean;
}

export interface StudioLink {
  id: string;
  title: string;
  path: string;
  relevanceScore: number;
  checked: boolean;
}

export interface StudioDocument {
  id: string;
  title: string;
  intent: KeywordIntent;
  keywords: string[];
  folderPath: string;
  slug: string;
  metaTitle: string;
  metaDescription: string;
  coverImage: string;
  coverFilename: string;
  directAnswer: string;
  bodyParagraph: string;
  markdownBody: string;
  headings: StudioHeading[];
  links: StudioLink[];
  hasSchema: boolean;
  hasFaq: boolean;
  hasComparisonTable: boolean;
  lastSavedText: string;
}

export type PublishChannelId =
  | 'wordpress'
  | 'custom-api'
  | 'torob'
  | 'basalam'
  | 'digikala'
  | 'divar'
  | 'instagram'
  | 'bale'
  | 'eitaa'
  | 'rubika';

export interface ChannelConnection {
  id: PublishChannelId;
  name: string;
  group: 'direct' | 'marketplace' | 'social';
  connected: boolean;
  handle: string;
  note: string;
}

export type QueueStatus = 'published' | 'sending' | 'ready' | 'failed';

export interface QueueItem {
  id: string;
  title: string;
  channelId: PublishChannelId;
  platform: string;
  scheduledDateJalali: string;
  scheduledTime: string;
  status: QueueStatus;
  attempts: number;
  maxAttempts: number;
  targetUrl?: string;
  note?: string;
  errorMessage?: string;
  feedbackNote?: string;
}

export interface PublishSettings {
  connectionType: 'wordpress' | 'custom-api';
  endpointUrl: string;
  apiKeyHint: string;
  dailyQuota: number;
  scheduleSlots: string[];
  autoPublishActive: boolean;
  channels: ChannelConnection[];
}

export type OrderStatus = 'pending' | 'approved' | 'completed' | 'cancelled';

export interface ServiceOrder {
  id: string;
  code: string;
  serviceName: string;
  basePriceToman: number;
  budgetMinToman: number;
  budgetMaxToman: number;
  timeline: string;
  dueDateJalali: string;
  brandName: string;
  siteUrl: string;
  phone: string;
  email: string;
  notes: string;
  fileName?: string;
  status: OrderStatus;
  deliveryLabel: string;
  createdAtJalali: string;
}

export type SubscriptionPlan = 'رایگان' | 'پایه' | 'حرفه‌ای' | 'آژانس';
export type CustomerStatus = 'فعال' | 'آزمایشی' | 'نزدیک به تمدید' | 'معلق';

export interface AdminCustomer {
  id: string;
  brand: string;
  domain: string;
  siteType: SiteType;
  plan: SubscriptionPlan;
  monthlyPriceToman: number;
  quotaUsed: number;
  quotaTotal: number;
  status: CustomerStatus;
  renewalDateJalali: string;
}

export type TeamAccessLevel = 'مدیر کل' | 'سئو و محتوا' | 'فنی و اتصال' | 'پشتیبانی';

export interface TeamMember {
  id: string;
  name: string;
  initials: string;
  email: string;
  avatar?: string;
  roleSummary: string;
  accessLevel: TeamAccessLevel;
  isActive: boolean;
}

export interface ActivityLog {
  id: string;
  text: string;
  timeAgo: string;
  createdAtJalali: string;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

export interface AppState {
  authUser: AuthUser | null;
  activeProjectId: ProjectId;
  projects: Record<ProjectId, ProjectInfo>;
  brandBooks: Record<ProjectId, BrandBook>;
  keywords: KeywordItem[];
  gscOpportunities: GscOpportunity[];
  folders: TopicFolder[];
  lastSyncTime: string;
  studioDoc: StudioDocument;
  publishSettings: PublishSettings;
  queue: QueueItem[];
  orders: ServiceOrder[];
  customers: AdminCustomer[];
  team: TeamMember[];
  activities: ActivityLog[];
}
