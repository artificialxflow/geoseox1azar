'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus, Pencil, Trash2, ExternalLink, Sparkles } from 'lucide-react';
import { Modal } from '@/components/shared/Modal';
import { ConfirmDeleteModal } from '@/components/shared/ConfirmDeleteModal';
import { SafeImage } from '@/components/shared/SafeImage';
import { useApp } from '@/context/AppContext';
import { BLOG_CATEGORIES } from '@/data/blog';
import type { BlogPost, BlogStatus } from '@/types';
import { formatNumber, parseNumericInput, toPersianDigits } from '@/utils/format';
import { formatJalaliKey, getTodayJalaliTehran } from '@/utils/jalali';
import { generateEditorialCoverDataUrl } from '@/utils/aiCover';

const COVER_PRESETS = [
  { label: 'کاور لپ‌تاپ و راهنما', src: '/images/laptop-guide-cover.jpg' },
  { label: 'کاور استودیوی محتوا', src: '/images/studio-cover-rag.jpg' },
  { label: 'کاور داشبورد جئوسئوایکس', src: '/images/hero-dashboard-mockup.jpg' },
];

export function AdminBlogTab() {
  const { state, addBlogPost, updateBlogPost, deleteBlogPost, notify } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [deletingPost, setDeletingPost] = useState<BlogPost | null>(null);

  const [form, setForm] = useState({
    title: '',
    slug: '',
    category: 'هوش مصنوعی و GEO',
    readTimeMinutes: '6',
    excerpt: '',
    directAnswer: '',
    coverImage: '/images/studio-cover-rag.jpg',
    bodyText: '',
    status: 'published' as BlogStatus,
  });

  const openAdd = () => {
    setEditingSlug(null);
    setForm({
      title: '',
      slug: '',
      category: 'هوش مصنوعی و GEO',
      readTimeMinutes: '6',
      excerpt: '',
      directAnswer: '',
      coverImage: '/images/studio-cover-rag.jpg',
      bodyText: '',
      status: 'published',
    });
    setModalOpen(true);
  };

  const openEdit = (post: BlogPost) => {
    setEditingSlug(post.slug);
    const body = post.sections
      .map((s) => `${s.heading}\n${s.paragraphs.join('\n')}`)
      .join('\n\n');
    setForm({
      title: post.title,
      slug: post.slug,
      category: post.category,
      readTimeMinutes: String(post.readTimeMinutes),
      excerpt: post.excerpt,
      directAnswer: post.directAnswer,
      coverImage: post.coverImage,
      bodyText: body,
      status: post.status ?? 'published',
    });
    setModalOpen(true);
  };

  const handleGenerateCover = () => {
    const cover = generateEditorialCoverDataUrl(
      form.title || 'مقاله تخصصی جئوسئوایکس',
      form.category,
      1
    );
    setForm((prev) => ({ ...prev, coverImage: cover }));
    notify('تصویر کاور مقاله با هوش مصنوعی ساخته شد.', 'info');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const rawBlocks = form.bodyText
      .split(/\n\s*\n/)
      .map((b) => b.trim())
      .filter(Boolean);

    const sections =
      rawBlocks.length > 0
        ? rawBlocks.map((block, idx) => {
            const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
            return {
              id: `sec-${idx + 1}`,
              heading: lines.length > 1 ? lines[0] : `بخش ${toPersianDigits(idx + 1)}`,
              paragraphs: lines.length > 1 ? lines.slice(1) : [lines[0]],
            };
          })
        : [
            {
              id: 'sec-1',
              heading: 'بررسی اصلی',
              paragraphs: [form.excerpt.trim() || form.directAnswer.trim() || form.title.trim()],
            },
          ];

    const cleanSlug =
      form.slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '-')
        .replace(/-+/g, '-') || `post-${Date.now().toString().slice(-5)}`;

    const payload: BlogPost = {
      slug: cleanSlug,
      title: form.title.trim(),
      category: form.category,
      publishedJalali: formatJalaliKey(getTodayJalaliTehran()),
      readTimeMinutes: Math.max(1, Math.round(parseNumericInput(form.readTimeMinutes))),
      excerpt: form.excerpt.trim() || form.directAnswer.trim() || form.title.trim(),
      coverImage: form.coverImage,
      directAnswer: form.directAnswer.trim() || form.excerpt.trim() || form.title.trim(),
      authorName: state.authUser?.fullName || 'تحریریه جئوسئوایکس',
      authorRole: 'تیم محتوا و GEO',
      status: form.status,
      sections,
    };

    if (editingSlug) {
      updateBlogPost(editingSlug, payload);
    } else {
      addBlogPost(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[13px] text-text-secondary">
            هر مقاله منتشرشده یا ویرایش‌شده در این بخش بلافاصله در صفحه{' '}
            <Link href="/blog" className="text-primary font-bold hover:underline">
              /blog
            </Link>{' '}
            به‌روز می‌شود.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[12px] font-bold cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>مقاله جدید</span>
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-right border-collapse min-w-[740px]">
          <thead className="bg-canvas border-b border-border text-[12px] text-text-secondary">
            <tr>
              <th className="px-4 py-3 font-bold">مقاله</th>
              <th className="px-4 py-3 font-bold">دسته‌بندی</th>
              <th className="px-4 py-3 font-bold">زمان مطالعه</th>
              <th className="px-4 py-3 font-bold">وضعیت</th>
              <th className="px-4 py-3 font-bold text-left">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-surface text-[13px]">
            {state.blogPosts.map((post) => {
              const isPublished = (post.status ?? 'published') === 'published';
              return (
                <tr key={post.slug} className="hover:bg-canvas/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <SafeImage
                        src={post.coverImage}
                        alt={post.title}
                        width={96}
                        height={64}
                        className="w-14 h-10 rounded-lg object-cover border border-border shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-text-primary line-clamp-1">{post.title}</p>
                        <p className="text-[11px] text-text-muted truncate" dir="ltr">
                          /blog/{post.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-text-secondary">{post.category}</td>
                  <td className="px-4 py-3 tabular-nums text-text-secondary">
                    {formatNumber(post.readTimeMinutes)} دقیقه
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() =>
                        updateBlogPost(post.slug, {
                          status: isPublished ? 'draft' : 'published',
                        })
                      }
                      className={`text-[12px] font-bold cursor-pointer hover:underline ${
                        isPublished ? 'text-on-geo-teal-soft' : 'text-on-warning-soft'
                      }`}
                    >
                      {isPublished ? 'منتشرشده' : 'پیش‌نویس'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-canvas text-[12px] font-medium text-primary hover:border-primary"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>مشاهده</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEdit(post)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-canvas text-[12px] font-medium text-text-primary hover:border-primary cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>ویرایش</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingPost(post)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-canvas text-[12px] font-medium text-error hover:bg-error-soft cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>حذف</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSlug ? 'ویرایش مقاله وبلاگ' : 'افزودن مقاله جدید به وبلاگ'}
      >
        <form onSubmit={handleSave} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-bold text-text-primary">عنوان مقاله</span>
            <input
              type="text"
              required
              autoFocus
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-primary focus:border-primary focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-bold text-text-primary">نشانی (Slug)</span>
              <input
                type="text"
                dir="ltr"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="new-geo-guide"
                className="px-3 py-2 rounded-xl border border-border bg-canvas text-[12px] text-text-primary focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-bold text-text-primary">دسته‌بندی</span>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="px-3 py-2 rounded-xl border border-border bg-canvas text-[12px] text-text-primary focus:border-primary focus:outline-none"
              >
                {BLOG_CATEGORIES.filter((c) => c !== 'همه مقالات').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-bold text-text-primary">وضعیت</span>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as BlogStatus })}
                className="px-3 py-2 rounded-xl border border-border bg-canvas text-[12px] text-text-primary focus:border-primary focus:outline-none"
              >
                <option value="published">منتشرشده</option>
                <option value="draft">پیش‌نویس</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-bold text-text-primary">تصویر کاور</span>
              <select
                value={form.coverImage}
                onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                className="px-3 py-2 rounded-xl border border-border bg-canvas text-[12px] text-text-primary focus:border-primary focus:outline-none"
              >
                {COVER_PRESETS.map((p) => (
                  <option key={p.src} value={p.src}>
                    {p.label}
                  </option>
                ))}
                {form.coverImage.startsWith('data:') && (
                  <option value={form.coverImage}>تصویر اختصاصی هوش مصنوعی</option>
                )}
              </select>
            </label>
            <div className="flex items-end gap-2">
              <button
                type="button"
                onClick={handleGenerateCover}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-geo-teal text-on-geo-teal text-[12px] font-bold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>ساخت کاور هوشمند</span>
              </button>
              <label className="w-20 flex flex-col gap-1">
                <span className="text-[11px] font-bold text-text-secondary">دقیقه</span>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={form.readTimeMinutes}
                  onChange={(e) => setForm({ ...form, readTimeMinutes: e.target.value })}
                  className="px-2.5 py-2 rounded-xl border border-border bg-canvas text-[12px] tabular-nums text-text-primary focus:border-primary focus:outline-none"
                />
              </label>
            </div>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-bold text-text-primary">
              پاسخ کوتاه برای هوش مصنوعی
            </span>
            <textarea
              rows={2}
              value={form.directAnswer}
              onChange={(e) => setForm({ ...form, directAnswer: e.target.value })}
              className="px-3 py-2 rounded-xl border border-border bg-canvas text-[12px] text-text-primary focus:border-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-bold text-text-primary">خلاصه کارت مقاله</span>
            <input
              type="text"
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              className="px-3 py-2 rounded-xl border border-border bg-canvas text-[12px] text-text-primary focus:border-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-bold text-text-primary">
              متن اصلی مقاله (بخش‌ها را با یک خط خالی جدا کنید)
            </span>
            <textarea
              rows={5}
              value={form.bodyText}
              onChange={(e) => setForm({ ...form, bodyText: e.target.value })}
              placeholder={'عنوان بخش اول\nمتن پاراگراف اول...\n\nعنوان بخش دوم\nمتن پاراگراف دوم...'}
              className="px-3 py-2 rounded-xl border border-border bg-canvas text-[12px] leading-relaxed text-text-primary focus:border-primary focus:outline-none"
            />
          </label>

          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-border bg-canvas text-[13px] text-text-secondary cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-primary text-on-primary text-[13px] font-bold cursor-pointer"
            >
              ذخیره مقاله
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDeleteModal
        open={Boolean(deletingPost)}
        onClose={() => setDeletingPost(null)}
        onConfirm={() => deletingPost && deleteBlogPost(deletingPost.slug)}
        title="تأیید حذف مقاله وبلاگ"
        itemLabel={deletingPost?.title ?? ''}
      />
    </div>
  );
}
