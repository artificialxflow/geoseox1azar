'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowRight, ArrowLeft, Rocket, CheckCircle2, BookOpenText } from 'lucide-react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SafeImage } from '@/components/shared/SafeImage';
import { useApp } from '@/context/AppContext';
import { toPersianDigits } from '@/utils/format';

export default function BlogDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug ?? '';
  const { state } = useApp();

  const publishedPosts = useMemo(
    () => state.blogPosts.filter((p) => (p.status ?? 'published') === 'published'),
    [state.blogPosts]
  );

  const post = useMemo(
    () => state.blogPosts.find((p) => p.slug === slug) ?? null,
    [state.blogPosts, slug]
  );

  const related = useMemo(
    () => publishedPosts.filter((p) => p.slug !== slug).slice(0, 3),
    [publishedPosts, slug]
  );

  if (!post) {
    return (
      <div className="bg-canvas text-text-primary min-h-dvh flex flex-col">
        <PublicHeader />
        <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-20 text-center flex flex-col items-center gap-4">
          <BookOpenText className="w-10 h-10 text-text-muted" />
          <h1 className="font-bold text-[22px] text-text-primary">مقاله مورد نظر یافت نشد</h1>
          <p className="text-[14px] text-text-secondary">
            ممکن است این مقاله حذف شده باشد یا نشانی آن تغییر کرده باشد.
          </p>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-[13px] font-bold"
          >
            <ArrowRight className="w-4 h-4" />
            <span>بازگشت به وبلاگ</span>
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="bg-canvas text-text-primary min-h-dvh flex flex-col">
      <PublicHeader />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-text-secondary hover:text-primary mb-6"
        >
          <ArrowRight className="w-4 h-4" />
          <span>بازگشت به فهرست مقالات</span>
        </Link>

        {post.status === 'draft' && (
          <div className="mb-6 rounded-xl bg-warning-soft/60 border border-warning/30 p-3.5 text-[13px] font-bold text-on-warning-soft">
            این مقاله در وضعیت «پیش‌نویس» است و در فهرست عمومی وبلاگ نمایش داده نمی‌شود.
          </div>
        )}

        <article className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
            <header className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-text-muted">
                <span className="font-bold text-on-geo-teal-soft">{post.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{post.publishedJalali}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {toPersianDigits(post.readTimeMinutes)} دقیقه مطالعه
                </span>
              </div>
              <h1 className="font-bold text-[24px] sm:text-[34px] leading-snug text-text-primary text-balance">
                {post.title}
              </h1>
              <p className="text-[13px] text-text-secondary">
                نویسنده: <strong className="text-text-primary">{post.authorName}</strong> ·{' '}
                {post.authorRole}
              </p>
            </header>

            <div className="rounded-2xl overflow-hidden border border-border card-elevated">
              <SafeImage
                src={post.coverImage}
                alt={post.title}
                width={960}
                height={540}
                className="w-full h-56 sm:h-80 object-cover"
              />
            </div>

            <section className="rounded-2xl bg-geo-teal-soft/55 border border-geo-teal/30 p-5 flex flex-col gap-2">
              <span className="text-[12px] font-bold text-on-geo-teal-soft">
                پاسخ کوتاه برای هوش مصنوعی و مطالعه سریع
              </span>
              <p className="text-[14px] sm:text-[15px] leading-8 text-text-primary font-medium">
                {post.directAnswer}
              </p>
            </section>

            <div className="bg-surface border border-border rounded-2xl p-5 sm:p-8 card-elevated flex flex-col gap-8">
              {post.sections.map((sec) => (
                <section key={sec.id} id={sec.id} className="scroll-mt-24 flex flex-col gap-3">
                  <h2 className="font-bold text-[19px] sm:text-[22px] text-text-primary">
                    {sec.heading}
                  </h2>
                  {sec.paragraphs.map((p, idx) => (
                    <p
                      key={idx}
                      className="text-[15px] leading-8 text-text-secondary max-w-prose"
                    >
                      {p}
                    </p>
                  ))}
                  {sec.bullets && sec.bullets.length > 0 && (
                    <ul className="flex flex-col gap-2 pt-1 text-[14px] text-text-primary">
                      {sec.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-geo-teal shrink-0 mt-1" />
                          <span className="leading-7">{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {sec.callout && (
                    <div className="mt-2 p-4 rounded-xl bg-primary-soft/60 border border-primary/20 text-[13px] leading-7 text-on-primary-soft font-medium">
                      {sec.callout}
                    </div>
                  )}
                </section>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4 flex flex-col gap-5 lg:sticky lg:top-20 min-w-0">
            <nav
              aria-label="فهرست مطالب مقاله"
              className="bg-surface border border-border rounded-2xl p-5 card-elevated flex flex-col gap-3"
            >
              <h2 className="font-bold text-[15px] text-text-primary pb-2 border-b border-border">
                فهرست مطالب
              </h2>
              <ul className="flex flex-col gap-2 text-[13px]">
                {post.sections.map((sec, idx) => (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      className="flex items-start gap-2 text-text-secondary hover:text-primary transition-colors leading-snug"
                    >
                      <span className="font-bold text-primary tabular-nums shrink-0">
                        {toPersianDigits(idx + 1)}.
                      </span>
                      <span>{sec.heading}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="rounded-2xl deep-indigo-band text-white p-5 flex flex-col gap-3">
              <h3 className="font-bold text-[17px] text-white">
                سایت خودتان را به استاندارد GEO برسانید
              </h3>
              <p className="text-[13px] text-slate-300 leading-relaxed">
                کتابچه برند، درخت موضوعی و پیش‌نمایش زنده فایل llms.txt را بدون نیاز به کارت بانکی
                امتحان کنید.
              </p>
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#0F172A] hover:bg-slate-100 text-[13px] font-bold transition-colors"
              >
                <Rocket className="w-4 h-4" />
                <span>شروع رایگان</span>
              </Link>
            </div>
          </aside>
        </article>

        {related.length > 0 && (
          <section className="mt-14 pt-10 border-t border-border">
            <div className="flex items-center justify-between gap-2 mb-6">
              <h2 className="font-bold text-[20px] text-text-primary">مقالات مرتبط</h2>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1 text-[13px] font-bold text-primary hover:underline"
              >
                <span>همه مقالات</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/blog/${item.slug}`}
                  className="bg-surface border border-border rounded-2xl p-4 card-elevated hover:border-primary transition-colors flex flex-col gap-2"
                >
                  <span className="text-[11px] font-bold text-on-geo-teal-soft">
                    {item.category}
                  </span>
                  <h3 className="font-bold text-[15px] text-text-primary leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-[12px] text-text-secondary line-clamp-2 leading-relaxed">
                    {item.excerpt}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
