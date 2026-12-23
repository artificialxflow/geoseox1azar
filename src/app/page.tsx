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
  Check,
  ClipboardPlus,
} from 'lucide-react';
import { PWAInstallButton } from '@/components/pwa/PWAInstallButton';

const CHANNELS = [
  'وردپرس (WordPress)',
  'ووکامرس (WooCommerce)',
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

const PRICING_PLANS = [
  {
    name: 'رایگان (شروع همیشگی)',
    limitLabel: 'شروع سریع',
    priceText: '۰',
    featured: false,
    ctaLabel: 'شروع رایگان',
    ctaHref: '/register',
    features: [
      '۳ محتوای سئو و AI در ماه',
      'ساخت کتابچه برند و ۵۰ صفحه سایت',
      'بدون نیاز به کارت بانکی',
    ],
  },
  {
    name: 'پایه',
    limitLabel: '۱ وب‌سایت',
    priceText: '۱,۹۰۰,۰۰۰',
    featured: false,
    ctaLabel: 'انتخاب پلن پایه',
    ctaHref: '/dashboard',
    features: [
      '۲۰ مقاله یا صفحه محصول در ماه',
      'اتصال وردپرس و سرچ کنسول گوگل',
      'درخت موضوعی و لینک داخلی خودکار',
    ],
  },
  {
    name: 'حرفه‌ای',
    limitLabel: 'پیشنهاد ویژه',
    priceText: '۴,۵۰۰,۰۰۰',
    featured: true,
    ctaLabel: 'شروع با پلن حرفه‌ای',
    ctaHref: '/dashboard',
    features: [
      '۵۰ مقاله یا محصول در ماه',
      'انتشار در بله، ایتا، روبیکا و خروجی ترب/باسلام',
      'گزارش فرصت‌های سرچ کنسول گوگل',
    ],
  },
  {
    name: 'آژانس',
    limitLabel: 'نامحدود',
    priceText: '۱۱,۸۰۰,۰۰۰',
    featured: false,
    ctaLabel: 'درخواست مشاوره آژانس',
    ctaHref: '/services',
    features: [
      '۲۰۰ مقاله یا محصول در ماه',
      'رابط برنامه‌نویسی (API) اختصاصی',
      'مدیریت هم‌زمان چندین تیم و مشتری',
    ],
  },
];

export default function LandingPage() {
  return (
    <div className="bg-canvas text-text-primary min-h-dvh flex flex-col">
      {/* Sticky Header — safe on 360px with zero logo/login overlap */}
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 whitespace-nowrap shrink-0 min-w-0"
          >
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-primary flex items-center justify-center shadow-sm shrink-0">
              <span className="font-bold text-[14px] sm:text-[15px] text-on-primary">X</span>
            </span>
            <span className="font-bold text-[15px] sm:text-[18px] text-text-primary whitespace-nowrap">
              جئوسئوایکس
            </span>
          </Link>

          <nav
            className="hidden lg:flex items-center gap-7 text-[14px] font-medium text-text-secondary"
            aria-label="ناوبری صفحه اصلی"
          >
            <a href="#features" className="hover:text-primary transition-colors whitespace-nowrap shrink-0">
              امکانات
            </a>
            <a href="#omnichannel" className="hover:text-primary transition-colors whitespace-nowrap shrink-0">
              کانال‌های فروش
            </a>
            <a href="#services" className="hover:text-primary transition-colors whitespace-nowrap shrink-0">
              خدمات اختصاصی
            </a>
            <a href="#pricing" className="hover:text-primary transition-colors whitespace-nowrap shrink-0">
              تعرفه‌ها
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div className="hidden sm:block">
              <PWAInstallButton compact />
            </div>
            <Link
              href="/login"
              className="px-3 sm:px-4 py-2 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[12px] sm:text-[13px] font-medium text-text-primary transition-colors whitespace-nowrap shrink-0"
            >
              ورود
            </Link>
            <Link
              href="/dashboard"
              className="px-3 sm:px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[12px] sm:text-[13px] font-medium shadow-sm transition-colors whitespace-nowrap shrink-0"
            >
              شروع رایگان
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="hero-mist border-b border-border/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center gap-5 min-w-0">
                <p className="text-[12px] font-medium text-on-geo-teal-soft">
                  سئو و دیده‌شدن در هوش مصنوعی (GEO) · ویژه کسب‌وکارهای فارسی
                </p>
                <h1 className="font-bold text-[28px] leading-[40px] sm:text-[40px] sm:leading-[56px] text-text-primary text-balance">
                  محتوایی بسازید که هم در گوگل رتبه بگیرد، هم توسط هوش مصنوعی پیشنهاد شود
                </h1>
                <p className="text-[14px] leading-[26px] sm:text-[16px] sm:leading-[28px] text-text-secondary max-w-prose">
                  جئوسئوایکس ساختار فروشگاه یا مجله شما را با درخت موضوعی منظم می‌چیند، کتابچه برند
                  (Brand Book) می‌سازد و مقالات یا توضیحات محصول را برای وردپرس، ترب، باسلام،
                  دیجی‌کالا، دیوار و پیام‌رسان‌های ایرانی آماده و منتشر می‌کند.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-xl bg-primary hover:bg-primary-hover text-on-primary shadow-md text-[14px] font-medium transition-colors whitespace-nowrap"
                  >
                    <Rocket className="w-5 h-5 shrink-0" />
                    <span>ورود به داشبورد دمو</span>
                  </Link>
                  <a
                    href="#features"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-surface hover:bg-surface-subtle border border-border text-text-primary card-elevated text-[14px] font-medium transition-colors whitespace-nowrap"
                  >
                    <PlayCircle className="w-5 h-5 text-primary shrink-0" />
                    <span>آشنایی با امکانات</span>
                  </a>
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-[13px] text-text-secondary">
                  <span className="inline-flex items-center gap-1.5">
                    <BadgeCheck className="w-4 h-4 text-geo-teal shrink-0" />
                    اتصال مستقیم وردپرس و ووکامرس
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <BadgeCheck className="w-4 h-4 text-violet shrink-0" />
                    تقویم شمسی و پشتیبانی فارسی
                  </span>
                </div>
              </div>

              {/* Preview Panel */}
              <div className="lg:col-span-6 min-w-0 flex">
                <div className="w-full bg-surface border border-border rounded-2xl p-4 sm:p-6 card-elevated flex flex-col justify-between gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border">
                    <span className="font-bold text-[15px] text-text-primary">
                      فروشگاه آنلاین «لپ‌تاپ‌مارکت»
                    </span>
                    <span className="text-[12px] font-medium text-on-geo-teal-soft">
                      انتشار خودکار · فعال
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-canvas border border-border rounded-xl p-3.5 flex flex-col gap-1">
                      <span className="text-[12px] text-text-secondary">امتیاز دیده‌شدن در AI</span>
                      <span className="font-bold text-[22px] text-on-geo-teal-soft tabular-nums">
                        ۹۳ از ۱۰۰
                      </span>
                      <span className="text-[12px] text-text-muted">پاسخ مستقیم آماده</span>
                    </div>
                    <div className="bg-canvas border border-border rounded-xl p-3.5 flex flex-col gap-1">
                      <span className="text-[12px] text-text-secondary">صفحات همگام‌شده</span>
                      <span className="font-bold text-[22px] text-text-primary tabular-nums">
                        ۱۸۴
                      </span>
                      <span className="text-[12px] text-text-muted">۳ پوشه اصلی فعال</span>
                    </div>
                    <div className="bg-canvas border border-border rounded-xl p-3.5 flex flex-col gap-1">
                      <span className="text-[12px] text-text-secondary">زمان ارسال بعدی</span>
                      <span className="font-bold text-[20px] text-primary tabular-nums">
                        ۱۴:۰۰
                      </span>
                      <span className="text-[12px] text-text-muted">به وقت تهران</span>
                    </div>
                  </div>

                  <div className="rounded-xl bg-violet-soft/60 border border-border p-4 flex flex-col gap-1.5">
                    <span className="text-[12px] font-bold text-on-violet-soft">
                      مقاله در صف انتشار · مجله راهنمای خرید فناوری
                    </span>
                    <p className="text-[13px] text-text-primary leading-relaxed">
                      «مقایسه لپ‌تاپ ایسوس و لنوو برای دانشجویان رشته‌های مهندسی ۱۴۰۵» — متصل به
                      صفحه محصولات و سؤالات متداول.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-text-secondary pt-1 border-t border-border">
                    <span>کانال‌های فعال: وردپرس · ترب · دیجی‌کالا · بله · ایتا</span>
                    <Link href="/clusters" className="text-primary font-medium hover:underline">
                      مشاهده درخت موضوعی
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Channels Strip */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="bg-surface border border-border rounded-2xl p-4 sm:p-5 card-elevated flex flex-col gap-3 text-center">
            <span className="text-[12px] font-medium text-text-secondary">
              یکپارچه با فروشگاه‌سازها، مارکت‌پلیس‌ها و پیام‌رسان‌های پرکاربرد ایران
            </span>
            <p className="text-[13px] text-text-primary leading-8 font-medium">
              {CHANNELS.join('  ·  ')}
            </p>
          </div>
        </section>

        {/* Bento Grid */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="mb-6">
            <h2 className="font-bold text-[22px] sm:text-[28px] text-text-primary mb-1.5">
              امکانات هوشمند با زبان ساده
            </h2>
            <p className="text-[14px] text-text-secondary">
              همه ابزارها در یک مسیر ۶ گامه بدون قفل چیده شده‌اند تا آزادانه بین بخش‌ها جابه‌جا شوید.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <article className="md:col-span-7 bg-surface border border-border rounded-2xl p-5 sm:p-6 card-elevated flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
                    <FolderTree className="w-5 h-5" />
                  </span>
                  <h3 className="font-bold text-[17px] text-text-primary">
                    درخت موضوعی و فولدر‌بندی
                  </h3>
                </div>
                <p className="text-[14px] text-text-secondary leading-relaxed">
                  محتوای ستونی (Pillar) و مقالات زیرمجموعه (Cluster) مانند پوشه‌های منظم مدیریت
                  می‌شوند تا هیچ موضوع تکراری روی سایت تولید نشود.
                </p>
              </div>
              <div className="bg-canvas border border-border rounded-xl p-4 flex flex-col gap-2 text-[13px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-text-primary">لپ‌تاپ دانشجویی</span>
                  <span className="text-[12px] text-on-geo-teal-soft">پوشش قوی · ۱۸ صفحه</span>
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

            <article className="md:col-span-5 bg-surface border border-border rounded-2xl p-5 sm:p-6 card-elevated flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-violet-soft text-violet flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5" />
                  </span>
                  <h3 className="font-bold text-[17px] text-text-primary">
                    کتابچه برند (Brand Book)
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
                  <span className="font-medium text-text-primary">صمیمی و تخصصی</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-text-secondary">مزیت اصلی:</span>
                  <span className="font-medium text-on-geo-teal-soft">گارانتی ۱۸ ماهه</span>
                </div>
              </div>
            </article>

            <article className="md:col-span-5 bg-surface border border-border rounded-2xl p-5 sm:p-6 card-elevated flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-geo-teal-soft text-on-geo-teal-soft flex items-center justify-center shrink-0">
                    <Link2 className="w-5 h-5" />
                  </span>
                  <h3 className="font-bold text-[17px] text-text-primary">
                    لینک‌سازی داخلی هوشمند
                  </h3>
                </div>
                <p className="text-[14px] text-text-secondary leading-relaxed">
                  پیشنهاد خودکار لینک بین مقالات راهنمای خرید و صفحات محصول مرتبط برای تقویت سئوی
                  فروشگاه.
                </p>
              </div>
              <p className="text-[12px] text-primary bg-canvas border border-border rounded-xl p-3">
                خرید لپ‌تاپ دانشجویی · مقایسه ایسوس و لنوو · کیف و کوله‌پشتی استاندارد
              </p>
            </article>

            <article className="md:col-span-7 bg-surface border border-border rounded-2xl p-5 sm:p-6 card-elevated flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </span>
                  <h3 className="font-bold text-[17px] text-text-primary">
                    چک‌لیست آماده برای جست‌وجوی هوش مصنوعی (GEO)
                  </h3>
                </div>
                <p className="text-[14px] text-text-secondary leading-relaxed">
                  ساخت پاسخ مستقیم، جدول مقایسه و سؤالات متداول تا دستیارهای هوش مصنوعی نام برند شما
                  را به‌عنوان مرجع معتبر معرفی کنند.
                </p>
              </div>
              <div className="bg-geo-teal-soft/70 border border-border rounded-xl p-3.5 text-[13px] text-text-primary leading-relaxed">
                نمونه پاسخ مستقیم: برای برنامه‌نویسی با بودجه تا ۵۰ میلیون تومان، لپ‌تاپ‌های سری
                IdeaPad لنوو و VivoBook ایسوس با رم ۱۶ گیگابایت بهترین تعادل عملکرد و قیمت را دارند.
              </div>
            </article>
          </div>
        </section>

        {/* Deep Indigo Band */}
        <section id="omnichannel" className="deep-indigo-band text-white py-12 sm:py-16 my-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
            <div className="text-center max-w-2xl mx-auto flex flex-col gap-2">
              <h2 className="font-bold text-[22px] sm:text-[28px] text-white">
                یک بار تولید کنید، در همه کانال‌های فروش منتشر کنید
              </h2>
              <p className="text-[14px] text-slate-300 leading-relaxed">
                مدیریت زمان‌بندی ارسال مستقیم و بسته‌های آماده فروشگاهی و پیام‌رسان‌های ایرانی از
                یک داشبورد واحد.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white/10 border border-white/15 rounded-2xl p-5 sm:p-6 flex flex-col gap-3">
                <h3 className="font-bold text-[17px] text-white">انتشار مستقیم و زمان‌بندی‌شده</h3>
                <p className="text-[13px] text-slate-300 leading-relaxed">
                  ارسال خودکار طبق تقویم شمسی به وب‌سایت و کانال‌های پیام‌رسان:
                </p>
                <p className="text-[13px] text-teal-200 font-medium leading-7">
                  وردپرس (WordPress) · ووکامرس · API اختصاصی · بله · ایتا · روبیکا
                </p>
              </div>
              <div className="bg-white/10 border border-white/15 rounded-2xl p-5 sm:p-6 flex flex-col gap-3">
                <h3 className="font-bold text-[17px] text-white">بسته آماده برای مارکت‌پلیس‌ها</h3>
                <p className="text-[13px] text-slate-300 leading-relaxed">
                  عنوان استاندارد، توضیح کوتاه و جدول مشخصات مطابق قالب هر پلتفرم:
                </p>
                <p className="text-[13px] text-indigo-200 font-medium leading-7">
                  ترب · باسلام · دیجی‌کالا · دیوار · اینستاگرام
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Custom Services */}
        <section id="services" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="bg-surface border border-border rounded-2xl p-5 sm:p-8 card-elevated flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-bold text-[22px] sm:text-[28px] text-text-primary">
                  خدمات اختصاصی و ثبت سفارش
                </h2>
                <p className="text-[14px] text-text-secondary mt-1">
                  پیاده‌سازی کامل پروژه‌های طراحی سایت، مدیریت فروش، اتوماسیون و تولید ویدیو با هوش
                  مصنوعی.
                </p>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[14px] font-medium shadow-sm transition-colors whitespace-nowrap shrink-0"
              >
                <ClipboardPlus className="w-5 h-5" />
                <span>ثبت سفارش اختصاصی</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  title: 'طراحی سایت و فروشگاه',
                  desc: 'سایت سریع و استاندارد با ساختار آماده برای گوگل و هوش مصنوعی.',
                  icon: Globe,
                  color: 'text-primary',
                },
                {
                  title: 'سیستم CRM / ERP اختصاصی',
                  desc: 'پنل یکپارچه برای مدیریت مشتریان، فروش، انبار و پیگیری سفارش‌ها.',
                  icon: Building2,
                  color: 'text-geo-teal',
                },
                {
                  title: 'اتوماسیون فرآیندهای فروش',
                  desc: 'خودکارسازی پاسخ‌گویی، همگام‌سازی موجودی و گزارش‌گیری روزانه.',
                  icon: Cpu,
                  color: 'text-violet',
                },
                {
                  title: 'ویدیو و انیمیشن هوش مصنوعی',
                  desc: 'ساخت تیزر معرفی محصول و ریلز جذاب برای اینستاگرام و روبیکا.',
                  icon: Clapperboard,
                  color: 'text-primary',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-4 rounded-xl bg-canvas border border-border flex flex-col gap-2"
                  >
                    <Icon className={`w-6 h-6 ${item.color}`} />
                    <h3 className="font-bold text-[15px] text-text-primary">{item.title}</h3>
                    <p className="text-[13px] text-text-secondary leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pricing Section (Always fully visible & scrollable) */}
        <section id="pricing" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-20">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="font-bold text-[22px] sm:text-[28px] text-text-primary mb-2 text-balance">
              تعرفه‌های شفاف برای هر اندازه کسب‌وکار
            </h2>
            <p className="text-[14px] text-text-secondary">
              با پلن رایگان همیشگی شروع کنید و هر زمان نیاز داشتید ارتقا دهید.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {PRICING_PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`bg-surface rounded-2xl p-5 flex flex-col justify-between gap-6 ${
                  plan.featured
                    ? 'border-2 border-primary card-elevated-lg'
                    : 'border border-border card-elevated'
                }`}
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-[16px] text-text-primary">{plan.name}</h3>
                    <span
                      className={`text-[12px] font-medium shrink-0 ${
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
                <Link
                  href={plan.ctaHref}
                  className={`w-full text-center px-4 py-2.5 rounded-xl text-[13px] font-medium transition-colors ${
                    plan.featured
                      ? 'bg-primary hover:bg-primary-hover text-on-primary shadow-sm'
                      : 'border border-border bg-canvas hover:bg-surface-subtle text-text-primary'
                  }`}
                >
                  {plan.ctaLabel}
                </Link>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="bg-surface border-t border-border py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-[13px] text-text-secondary">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-text-primary">جئوسئوایکس</span>
            <span>·</span>
            <span>پلتفرم هوشمند سئو و دیده‌شدن در هوش مصنوعی</span>
          </div>
          <span>© ۱۴۰۵ جئوسئوایکس. تمامی حقوق محفوظ است.</span>
        </div>
      </footer>
    </div>
  );
}
