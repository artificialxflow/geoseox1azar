import Link from 'next/link';
import {
  Rocket,
  PlayCircle,
  BadgeCheck,
  FolderTree,
  BookOpen,
  Link2,
  Sparkles,
  Globe,
  Building2,
  Cpu,
  Clapperboard,
  Palette,
  Webhook,
  Check,
  ClipboardPlus,
  TrendingUp,
  ArrowLeft,
} from 'lucide-react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SafeImage } from '@/components/shared/SafeImage';
import { BeforeAfterComparisonChart } from '@/components/shared/Charts';
import { AddPlanButton, RequestQuoteButton } from '@/components/landing/PlanAndServiceButtons';
import { SUBSCRIPTION_PLANS, SERVICE_CATALOG } from '@/data/catalog';
import { BLOG_POSTS } from '@/data/blog';
import { formatToman, toPersianDigits } from '@/utils/format';

const CHANNELS = [
  'وردپرس',
  'ووکامرس',
  'سرچ کنسول گوگل',
  'ترب',
  'باسلام',
  'دیجی‌کالا',
  'دیوار',
  'اینستاگرام',
  'بله',
  'ایتا',
  'روبیکا',
];

const SERVICE_ICONS = {
  globe: { icon: Globe, color: 'text-primary' },
  crm: { icon: Building2, color: 'text-geo-teal' },
  automation: { icon: Cpu, color: 'text-violet' },
  design: { icon: Palette, color: 'text-primary' },
  video: { icon: Clapperboard, color: 'text-geo-teal' },
  api: { icon: Webhook, color: 'text-violet' },
};

export default function LandingPage() {
  const latestPosts = BLOG_POSTS.slice(0, 3);

  return (
    <div className="bg-canvas text-text-primary min-h-dvh flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="hero-mist border-b border-border/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center gap-6 min-w-0">
                <p className="text-[13px] font-bold text-on-geo-teal-soft">
                  جئوسئوایکس (GeoSEOx) · سئو و دیده‌شدن در هوش مصنوعی
                </p>
                <h1 className="font-bold text-[30px] leading-[44px] sm:text-[42px] sm:leading-[60px] text-text-primary text-balance">
                  محتوایی بسازید که هم در{' '}
                  <span className="text-primary">گوگل رتبه بگیرد</span>، هم توسط{' '}
                  <span className="text-on-geo-teal-soft">هوش مصنوعی</span> پیشنهاد شود
                </h1>
                <p className="text-[15px] leading-[28px] sm:text-[16px] sm:leading-[30px] text-text-secondary max-w-prose">
                  ساختار فروشگاه یا مجله شما را با درخت موضوعی منظم می‌چینیم، کتابچه برند یکپارچه
                  می‌سازیم و مقالات و توضیحات محصول را برای وردپرس، ترب، باسلام، دیجی‌کالا، دیوار
                  و پیام‌رسان‌های ایرانی آماده و منتشر می‌کنیم.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-primary hover:bg-primary-hover text-on-primary shadow-md text-[14px] font-bold transition-colors whitespace-nowrap"
                  >
                    <Rocket className="w-5 h-5 shrink-0" />
                    <span>ورود به داشبورد دمو</span>
                  </Link>
                  <a
                    href="#comparison"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-surface hover:bg-surface-subtle border border-border text-text-primary card-elevated text-[14px] font-medium transition-colors whitespace-nowrap"
                  >
                    <PlayCircle className="w-5 h-5 text-primary shrink-0" />
                    <span>مشاهده مقایسه نتایج</span>
                  </a>
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-[13px] text-text-secondary">
                  <span className="inline-flex items-center gap-1.5">
                    <BadgeCheck className="w-4 h-4 text-geo-teal shrink-0" />
                    اتصال مستقیم وردپرس و ووکامرس
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <BadgeCheck className="w-4 h-4 text-violet shrink-0" />
                    تقویم شمسی به وقت تهران
                  </span>
                </div>
              </div>

              {/* Dynamic Live Preview Panel */}
              <div className="lg:col-span-6 min-w-0 flex">
                <div className="w-full rounded-3xl p-5 sm:p-7 bg-gradient-to-br from-[#1E1B4B] via-[#1E293B] to-[#0F766E] text-white card-elevated-lg flex flex-col justify-between gap-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/15">
                    <div>
                      <p className="text-[12px] text-teal-200 font-medium">نمونه واقعی فعال</p>
                      <span className="font-bold text-[17px] text-white">
                        فروشگاه آنلاین «لپ‌تاپ‌مارکت»
                      </span>
                    </div>
                    <span className="text-[12px] font-bold text-teal-200">
                      انتشار خودکار فعال
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-white/10 border border-white/15 rounded-2xl p-4 flex flex-col gap-1">
                      <span className="text-[12px] text-slate-200">امتیاز دیده‌شدن</span>
                      <span className="font-bold text-[24px] text-teal-300 tabular-nums">
                        ۹۳٪
                      </span>
                      <span className="text-[11px] text-slate-300">پاسخ کوتاه آماده</span>
                    </div>
                    <div className="bg-white/10 border border-white/15 rounded-2xl p-4 flex flex-col gap-1">
                      <span className="text-[12px] text-slate-200">صفحات همگام</span>
                      <span className="font-bold text-[24px] text-white tabular-nums">
                        ۱۸۴
                      </span>
                      <span className="text-[11px] text-slate-300">۳ پوشه اصلی</span>
                    </div>
                    <div className="bg-white/10 border border-white/15 rounded-2xl p-4 flex flex-col gap-1">
                      <span className="text-[12px] text-slate-200">نوبت ارسال بعدی</span>
                      <span className="font-bold text-[22px] text-indigo-200 tabular-nums">
                        ۱۴:۰۰
                      </span>
                      <span className="text-[11px] text-slate-300">به وقت تهران</span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/10 border border-white/15 p-4 flex flex-col gap-1.5">
                    <span className="text-[12px] font-bold text-indigo-200">
                      پاسخ کوتاه برای هوش مصنوعی · مجله راهنمای خرید
                    </span>
                    <p className="text-[13px] text-slate-100 leading-relaxed">
                      «برای برنامه‌نویسی با بودجه تا ۵۰ میلیون تومان، سری IdeaPad لنوو به‌خاطر کیبورد
                      ارگونومیک و ارتقاپذیری رم انتخاب مطمئن‌تری است.»
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-slate-200 pt-1">
                    <span>کانال‌ها: وردپرس · ترب · دیجی‌کالا · بله · ایتا</span>
                    <Link href="/clusters" className="text-teal-200 font-bold hover:underline">
                      مشاهده درخت موضوعی
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Channels Strip */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
          <div className="bg-surface border border-border rounded-2xl p-4 sm:p-5 card-elevated flex flex-col gap-2 text-center">
            <span className="text-[12px] font-bold text-text-secondary">
              یکپارچه با فروشگاه‌سازها، بازارهای آنلاین و پیام‌رسان‌های پرکاربرد ایران
            </span>
            <p className="text-[13px] sm:text-[14px] text-text-primary leading-8 font-medium">
              {CHANNELS.join('  ·  ')}
            </p>
          </div>
        </section>

        {/* Before / After Comparison Section */}
        <section id="comparison" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="bg-surface border border-border rounded-3xl p-5 sm:p-8 card-elevated grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="inline-flex items-center gap-2 text-[12px] font-bold text-primary">
                <TrendingUp className="w-4 h-4" />
                <span>تفاوت پیش و پس از ساختارمندسازی با GeoSEOx</span>
              </div>
              <h2 className="font-bold text-[24px] sm:text-[30px] leading-snug text-text-primary text-balance">
                چرا برندهای مجهز به کتابچه برند و درخت موضوعی بیشتر دیده می‌شوند؟
              </h2>
              <p className="text-[14px] leading-relaxed text-text-secondary">
                مقایسه میانگین عملکرد یک فروشگاه اینترنتی پیش از سازمان‌دهی محتوا و پس از ایجاد
                صفحه اصلی موضوعی، پاسخ کوتاه برای هوش مصنوعی و لینک‌سازی داخلی منظم در سه ماه نخست.
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3.5 rounded-2xl bg-primary-soft/60 border border-primary/20">
                  <p className="text-[11px] text-on-primary-soft font-medium">رشد ارجاع هوش مصنوعی</p>
                  <p className="font-bold text-[22px] text-primary tabular-nums mt-0.5">+۴.۳ برابر</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-geo-teal-soft/70 border border-geo-teal/25">
                  <p className="text-[11px] text-on-geo-teal-soft font-medium">صرفه‌جویی زمان تولید</p>
                  <p className="font-bold text-[22px] text-on-geo-teal-soft tabular-nums mt-0.5">۶۸٪</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-canvas border border-border rounded-2xl p-5 sm:p-6">
              <BeforeAfterComparisonChart />
            </div>
          </div>
        </section>

        {/* Bento Grid */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="mb-7 max-w-2xl">
            <h2 className="font-bold text-[24px] sm:text-[30px] text-text-primary mb-2 text-balance">
              امکانات هوشمند با زبان ساده فارسی
            </h2>
            <p className="text-[14px] sm:text-[15px] text-text-secondary leading-relaxed">
              همه ابزارها در یک مسیر ۶ گامه بدون قفل چیده شده‌اند تا آزادانه بین بخش‌ها جابه‌جا شوید.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <article className="md:col-span-7 bg-surface border border-border rounded-2xl p-6 card-elevated flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-10 h-10 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
                    <FolderTree className="w-5 h-5" />
                  </span>
                  <h3 className="font-bold text-[18px] text-text-primary">
                    درخت موضوعی و فولدر‌بندی
                  </h3>
                </div>
                <p className="text-[14px] text-text-secondary leading-relaxed">
                  صفحه اصلی موضوعی و مقالات زیرمجموعه مانند پوشه‌های منظم مدیریت می‌شوند تا هیچ
                  موضوع تکراری یا بدون لینک داخلی روی سایت باقی نماند.
                </p>
              </div>
              <div className="bg-canvas border border-border rounded-xl p-4 flex flex-col gap-2 text-[13px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-text-primary">لپ‌تاپ دانشجویی</span>
                  <span className="text-[12px] font-medium text-on-geo-teal-soft">پوشش قوی · ۱۸ صفحه</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-text-secondary">
                  <span>راهنمای خرید لپ‌تاپ دانشجویی ۱۴۰۵</span>
                  <span className="text-on-geo-teal-soft shrink-0">منتشرشده</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-text-secondary">
                  <span>لپ‌تاپ گیمینگ تا ۵۰ میلیون تومان</span>
                  <span className="text-on-warning-soft shrink-0">نیاز به محتوا</span>
                </div>
              </div>
            </article>

            <article className="md:col-span-5 bg-surface border border-border rounded-2xl p-6 card-elevated flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-10 h-10 rounded-xl bg-violet-soft text-violet flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5" />
                  </span>
                  <h3 className="font-bold text-[18px] text-text-primary">
                    کتابچه برند
                  </h3>
                </div>
                <p className="text-[14px] text-text-secondary leading-relaxed">
                  لحن نوشتار، مخاطب هدف، مزایای رقابتی و خطوط قرمز برند را یک بار ثبت کنید تا تمام
                  محتواها یکدست تولید شوند.
                </p>
              </div>
              <div className="bg-canvas border border-border rounded-xl p-4 flex flex-col gap-2 text-[13px]">
                <div className="flex justify-between gap-2">
                  <span className="text-text-secondary">لحن برند:</span>
                  <span className="font-bold text-text-primary">صمیمی و تخصصی</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-text-secondary">مزیت اصلی:</span>
                  <span className="font-bold text-on-geo-teal-soft">گارانتی ۱۸ ماهه</span>
                </div>
              </div>
            </article>

            <article className="md:col-span-5 bg-surface border border-border rounded-2xl p-6 card-elevated flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-10 h-10 rounded-xl bg-geo-teal-soft text-on-geo-teal-soft flex items-center justify-center shrink-0">
                    <Link2 className="w-5 h-5" />
                  </span>
                  <h3 className="font-bold text-[18px] text-text-primary">
                    لینک‌سازی داخلی هوشمند
                  </h3>
                </div>
                <p className="text-[14px] text-text-secondary leading-relaxed">
                  پیشنهاد خودکار پیوند بین مقالات راهنمای خرید و صفحات محصول مرتبط برای تقویت جایگاه
                  گوگل.
                </p>
              </div>
              <p className="text-[12px] font-medium text-primary bg-canvas border border-border rounded-xl p-3">
                خرید لپ‌تاپ دانشجویی · مقایسه ایسوس و لنوو · کیف و کوله‌پشتی استاندارد
              </p>
            </article>

            <article className="md:col-span-7 bg-surface border border-border rounded-2xl p-6 card-elevated flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-10 h-10 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </span>
                  <h3 className="font-bold text-[18px] text-text-primary">
                    چک‌لیست آماده برای جست‌وجوی هوش مصنوعی
                  </h3>
                </div>
                <p className="text-[14px] text-text-secondary leading-relaxed">
                  ساخت پاسخ کوتاه، جدول مقایسه و سؤالات متداول تا دستیارهای هوش مصنوعی نام برند شما
                  را به‌عنوان مرجع معتبر معرفی کنند.
                </p>
              </div>
              <div className="bg-geo-teal-soft/65 border border-geo-teal/25 rounded-xl p-3.5 text-[13px] text-text-primary leading-relaxed">
                نمونه پاسخ کوتاه: برای برنامه‌نویسی با بودجه تا ۵۰ میلیون تومان، لپ‌تاپ‌های سری
                IdeaPad لنوو و VivoBook ایسوس با رم ۱۶ گیگابایت بهترین تعادل عملکرد و قیمت را دارند.
              </div>
            </article>
          </div>
        </section>

        {/* Deep Indigo Band */}
        <section id="omnichannel" className="deep-indigo-band text-white py-14 sm:py-16 my-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
            <div className="text-center max-w-2xl mx-auto flex flex-col gap-2">
              <h2 className="font-bold text-[24px] sm:text-[30px] text-white text-balance">
                یک بار تولید کنید، در همه کانال‌های فروش منتشر کنید
              </h2>
              <p className="text-[14px] text-slate-300 leading-relaxed">
                تفکیک شفاف میان کانال‌های «ارسال مستقیم» و «بسته آماده کپی» در یک برنامه هفتگی منظم.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white/10 border border-white/15 rounded-2xl p-6 flex flex-col gap-3">
                <h3 className="font-bold text-[18px] text-white">ارسال مستقیم و زمان‌بندی‌شده</h3>
                <p className="text-[13px] text-slate-300 leading-relaxed">
                  انتشار خودکار طبق تقویم شمسی به وقت تهران:
                </p>
                <p className="text-[13px] text-teal-200 font-bold leading-7">
                  وردپرس · ووکامرس · درگاه اتصال اختصاصی · بله · ایتا · روبیکا
                </p>
              </div>
              <div className="bg-white/10 border border-white/15 rounded-2xl p-6 flex flex-col gap-3">
                <h3 className="font-bold text-[18px] text-white">بسته آماده کپی برای بازارهای آنلاین</h3>
                <p className="text-[13px] text-slate-300 leading-relaxed">
                  عنوان استاندارد، توضیح کوتاه و جدول مشخصات مطابق قالب هر پلتفرم:
                </p>
                <p className="text-[13px] text-indigo-200 font-bold leading-7">
                  ترب · باسلام · دیجی‌کالا · دیوار · اینستاگرام
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Custom Services */}
        <section id="services" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="bg-surface border border-border rounded-3xl p-6 sm:p-8 card-elevated flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-bold text-[24px] sm:text-[30px] text-text-primary">
                  خدمات اختصاصی در کنار پلتفرم
                </h2>
                <p className="text-[14px] text-text-secondary mt-1">
                  طراحی سایت و فروشگاه، سیستم مدیریت مشتریان (CRM/ERP)، اتوماسیون، گرافیک، ویدیو و
                  انیمیشن هوش مصنوعی — نیاز پروژه را ثبت کنید و مظنه دقیق دریافت نمایید.
                </p>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[14px] font-bold shadow-sm transition-colors whitespace-nowrap shrink-0"
              >
                <ClipboardPlus className="w-5 h-5" />
                <span>مشاهده همه خدمات</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SERVICE_CATALOG.map((svc) => {
                const { icon: Icon, color } = SERVICE_ICONS[svc.iconKey];
                return (
                  <div
                    key={svc.id}
                    className="p-5 rounded-2xl bg-canvas border border-border hover:border-border-strong transition-colors flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="w-10 h-10 rounded-xl bg-surface border border-border flex items-center justify-center shrink-0">
                        <Icon className={`w-5 h-5 ${color}`} />
                      </span>
                      <span className="text-[11px] text-text-muted">{svc.timeline}</span>
                    </div>
                    <h3 className="font-bold text-[15px] text-text-primary leading-snug">
                      {svc.name}
                    </h3>
                    <p className="text-[13px] text-text-secondary leading-relaxed">
                      {svc.shortDesc}
                    </p>
                    <p className="text-[13px] font-bold text-text-primary tabular-nums pt-1">
                      برآورد: {formatToman(svc.basePriceToman)} تا {formatToman(svc.maxPriceToman)}
                    </p>
                    <RequestQuoteButton service={svc} />
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="font-bold text-[24px] sm:text-[30px] text-text-primary mb-2 text-balance">
              تعرفه‌های شفاف برای هر اندازه کسب‌وکار
            </h2>
            <p className="text-[14px] text-text-secondary">
              با پلن رایگان همیشگی شروع کنید یا پلن مناسب خود را به سبد خرید اضافه نمایید.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {SUBSCRIPTION_PLANS.map((plan) => (
              <div
                key={plan.plan}
                className={`bg-surface rounded-2xl p-5 flex flex-col justify-between gap-6 ${
                  plan.featured
                    ? 'border-2 border-primary card-elevated-lg'
                    : 'border border-border card-elevated'
                }`}
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-[16px] text-text-primary">{plan.title}</h3>
                    <span
                      className={`text-[12px] font-bold shrink-0 ${
                        plan.featured ? 'text-violet' : 'text-text-muted'
                      }`}
                    >
                      {plan.limitLabel}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span
                      className={`font-bold text-[26px] tabular-nums ${
                        plan.featured ? 'text-primary' : 'text-text-primary'
                      }`}
                    >
                      {plan.priceText}
                    </span>
                    <span className="text-[13px] text-text-secondary">تومان / ماه</span>
                  </div>
                  <ul className="flex flex-col gap-2.5 pt-4 border-t border-border text-[13px] text-text-secondary">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-geo-teal shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <AddPlanButton plan={plan} />
              </div>
            ))}
          </div>
        </section>

        {/* Latest 3 Blog Articles Preview */}
        <section id="blog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-20">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
            <div className="max-w-xl">
              <h2 className="font-bold text-[24px] sm:text-[30px] text-text-primary">
                آخرین مقالات وبلاگ تخصصی GeoSEOx
              </h2>
              <p className="text-[14px] text-text-secondary mt-1">
                راهنماهای عملی برای دیده‌شدن در هوش مصنوعی، فایل llms.txt و افزایش فروش ارگانیک.
              </p>
            </div>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-border bg-surface hover:border-primary text-[13px] font-bold text-primary transition-colors"
            >
              <span>مشاهده همه مقالات ({toPersianDigits(BLOG_POSTS.length)})</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {latestPosts.map((post) => (
              <article
                key={post.slug}
                className="bg-surface border border-border rounded-2xl overflow-hidden card-elevated flex flex-col justify-between group"
              >
                <div>
                  <Link href={`/blog/${post.slug}`} className="block overflow-hidden">
                    <SafeImage
                      src={post.coverImage}
                      alt={post.title}
                      width={640}
                      height={360}
                      className="w-full h-44 object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </Link>
                  <div className="p-5 flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-text-muted">
                      <span className="font-medium text-on-geo-teal-soft">{post.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{toPersianDigits(post.readTimeMinutes)} دقیقه</span>
                    </div>
                    <Link href={`/blog/${post.slug}`}>
                      <h3 className="font-bold text-[16px] leading-snug text-text-primary group-hover:text-primary transition-colors">
                        {post.title}
                      </h3>
                    </Link>
                    <p className="text-[13px] text-text-secondary leading-relaxed line-clamp-2">
                      {post.excerpt}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-4 pt-2 flex items-center justify-between border-t border-border/60 text-[12px]">
                  <span className="text-text-muted tabular-nums">{post.publishedJalali}</span>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
                  >
                    <span>مطالعه</span>
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
