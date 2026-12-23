'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, ArrowLeft, BookOpenText } from 'lucide-react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SafeImage } from '@/components/shared/SafeImage';
import { useApp } from '@/context/AppContext';
import { BLOG_CATEGORIES } from '@/data/blog';
import { toPersianDigits } from '@/utils/format';

export default function BlogIndexPage() {
  const { state } = useApp();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('همه مقالات');

  const publishedPosts = useMemo(
    () => state.blogPosts.filter((p) => (p.status ?? 'published') === 'published'),
    [state.blogPosts]
  );

  const categories = useMemo(() => {
    const dynamicCats = publishedPosts.map((p) => p.category);
    return Array.from(new Set([...BLOG_CATEGORIES, ...dynamicCats]));
  }, [publishedPosts]);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publishedPosts.filter((post) => {
      const matchCat =
        activeCategory === 'همه مقالات' || post.category === activeCategory;
      const matchQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [publishedPosts, search, activeCategory]);

  return (
    <div className="bg-canvas text-text-primary min-h-dvh flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        <section className="hero-mist border-b border-border/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 flex flex-col gap-5">
            <div className="max-w-2xl flex flex-col gap-3">
              <p className="inline-flex items-center gap-1.5 text-[13px] font-bold text-on-geo-teal-soft">
                <BookOpenText className="w-4 h-4 shrink-0" />
                <span>وبلاگ تخصصی جئوسئوایکس</span>
              </p>
              <h1 className="font-bold text-[28px] sm:text-[38px] leading-snug text-text-primary text-balance">
                آموزش کاربردی سئو و دیده‌شدن در هوش مصنوعی (GEO)
              </h1>
              <p className="text-[14px] sm:text-[15px] text-text-secondary leading-relaxed">
                مقالات کوتاه و عملی درباره کتابچه برند، درخت موضوعی، استاندارد llms.txt و افزایش
                فروش فروشگاه‌های اینترنتی ایرانی.
              </p>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-2">
              <div className="relative w-full lg:w-80">
                <Search className="w-4 h-4 text-text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="جست‌وجوی مقاله یا موضوع..."
                  className="w-full pr-10 pl-3.5 py-2.5 rounded-xl border border-border bg-surface text-[13px] text-text-primary focus:border-primary focus:outline-none"
                />
              </div>

              <div
                className="flex items-center gap-1.5 p-1 bg-surface border border-border rounded-xl overflow-x-auto max-w-full"
                role="tablist"
                aria-label="دسته‌بندی مقالات"
              >
                {categories.map((cat) => {
                  const active = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-primary text-on-primary shadow-sm'
                          : 'text-text-secondary hover:text-text-primary hover:bg-canvas'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          {filteredPosts.length === 0 ? (
            <div className="bg-surface border border-dashed border-border-strong rounded-2xl p-10 text-center flex flex-col items-center gap-3">
              <p className="text-[15px] font-medium text-text-primary">
                مقاله‌ای با جست‌وجو یا دسته‌بندی انتخاب‌شده پیدا نشد.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setActiveCategory('همه مقالات');
                }}
                className="px-4 py-2 rounded-xl bg-primary text-on-primary text-[13px] font-medium cursor-pointer"
              >
                نمایش همه مقالات
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPosts.map((post) => (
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
                        className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    </Link>
                    <div className="p-5 flex flex-col gap-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-[12px] text-text-muted">
                        <span className="text-on-geo-teal-soft font-medium">{post.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{post.publishedJalali}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {toPersianDigits(post.readTimeMinutes)} دقیقه
                        </span>
                      </div>
                      <Link href={`/blog/${post.slug}`}>
                        <h2 className="font-bold text-[17px] leading-snug text-text-primary group-hover:text-primary transition-colors">
                          {post.title}
                        </h2>
                      </Link>
                      <p className="text-[13px] text-text-secondary leading-relaxed line-clamp-3">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5 pt-2 flex items-center justify-between border-t border-border/60 text-[12px]">
                    <span className="text-text-secondary">{post.authorName}</span>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
                    >
                      <span>مطالعه مقاله</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="mt-14 rounded-3xl deep-indigo-band text-white p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl flex flex-col gap-2">
              <h2 className="font-bold text-[22px] sm:text-[26px] text-white">
                می‌خواهید همین اصول را روی سایت خودتان اجرا کنید؟
              </h2>
              <p className="text-[14px] text-slate-300 leading-relaxed">
                با پلن رایگان جئوسئوایکس شروع کنید؛ کتابچه برند، درخت موضوعی و پیش‌نمایش زنده
                llms.txt را در چند دقیقه بسازید.
              </p>
            </div>
            <Link
              href="/register"
              className="px-6 py-3 rounded-xl bg-white text-[#0F172A] hover:bg-slate-100 text-[14px] font-bold whitespace-nowrap text-center shrink-0 transition-colors"
            >
              شروع رایگان
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
