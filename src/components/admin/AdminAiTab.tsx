'use client';

import { useState } from 'react';
import { Bot, Search, Plus, Trash2, Save, Info, KeyRound } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { AiProviderConfig, WebSearchEngineId } from '@/types';

export function AdminAiTab() {
  const { state, updateAiSettings, notify } = useApp();
  const [providers, setProviders] = useState<AiProviderConfig[]>(state.aiSettings.providers);
  const [defaultTextProviderId, setDefaultTextProviderId] = useState(
    state.aiSettings.defaultTextProviderId
  );
  const [defaultImageProviderId, setDefaultImageProviderId] = useState(
    state.aiSettings.defaultImageProviderId
  );
  const [defaultSearchEngine, setDefaultSearchEngine] = useState<WebSearchEngineId>(
    state.aiSettings.defaultSearchEngine
  );
  const [perplexityApiKey, setPerplexityApiKey] = useState(state.aiSettings.perplexityApiKey);
  const [perplexityModel, setPerplexityModel] = useState(state.aiSettings.perplexityModel);
  const [googleSearchNote, setGoogleSearchNote] = useState(state.aiSettings.googleSearchNote);

  // Add custom provider form
  const [newName, setNewName] = useState('');
  const [newModel, setNewModel] = useState('');
  const [newBaseUrl, setNewBaseUrl] = useState('');
  const [newKey, setNewKey] = useState('');

  const updateProviderField = (
    id: string,
    field: keyof AiProviderConfig,
    value: string
  ) => {
    setProviders((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  const handleAddCustomProvider = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const id = `custom-${Date.now().toString().slice(-5)}`;
    const next: AiProviderConfig = {
      id,
      name: newName.trim(),
      label: newName.trim(),
      apiKey: newKey.trim(),
      model: newModel.trim() || 'custom-model-v1',
      baseUrl: newBaseUrl.trim() || undefined,
      isCustom: true,
    };
    setProviders((prev) => [...prev, next]);
    setNewName('');
    setNewModel('');
    setNewBaseUrl('');
    setNewKey('');
    notify(`ارائه‌دهنده دلخواه «${next.label}» اضافه شد؛ برای ذخیره نهایی دکمه ذخیره را بزنید.`, 'info');
  };

  const handleRemoveProvider = (id: string) => {
    setProviders((prev) => prev.filter((p) => p.id !== id));
    if (defaultTextProviderId === id && providers[0]) {
      setDefaultTextProviderId(providers[0].id);
    }
    if (defaultImageProviderId === id && providers[0]) {
      setDefaultImageProviderId(providers[0].id);
    }
  };

  const handleSaveAll = () => {
    updateAiSettings({
      providers,
      defaultTextProviderId,
      defaultImageProviderId,
      defaultSearchEngine,
      perplexityApiKey,
      perplexityModel,
      googleSearchNote,
    });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Default Provider Selection */}
      <div className="rounded-2xl bg-canvas border border-border p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-[15px] text-text-primary flex items-center gap-2">
              <Bot className="w-4 h-4 text-primary" />
              <span>انتخاب ارائه‌دهنده پیش‌فرض تولید محتوا و تصویر</span>
            </h3>
            <p className="text-[12px] text-text-secondary mt-0.5">
              تنظیمات در مرورگر ذخیره می‌شود و استودیو از ارائه‌دهنده انتخابی شما نام می‌برد.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSaveAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-geo-teal hover:opacity-95 text-on-geo-teal text-[12px] font-bold cursor-pointer whitespace-nowrap"
          >
            <Save className="w-4 h-4" />
            <span>ذخیره همه تنظیمات</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-bold text-text-primary">
              ارائه‌دهنده پیش‌فرض تولید متن مقاله
            </span>
            <select
              value={defaultTextProviderId}
              onChange={(e) => setDefaultTextProviderId(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-border bg-surface text-[13px] text-text-primary focus:border-primary focus:outline-none"
            >
              {providers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} ({p.model})
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-bold text-text-primary">
              ارائه‌دهنده پیش‌فرض ساخت تصویر
            </span>
            <select
              value={defaultImageProviderId}
              onChange={(e) => setDefaultImageProviderId(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-border bg-surface text-[13px] text-text-primary focus:border-primary focus:outline-none"
            >
              {providers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} ({p.model})
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Providers List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {providers.map((p) => (
          <div
            key={p.id}
            className="rounded-2xl bg-canvas border border-border p-4 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <KeyRound className="w-4 h-4 text-primary shrink-0" />
                <h4 className="font-bold text-[14px] text-text-primary truncate">{p.label}</h4>
              </div>
              {p.isCustom && (
                <button
                  type="button"
                  onClick={() => handleRemoveProvider(p.id)}
                  className="p-1.5 rounded-lg border border-border bg-surface text-error hover:bg-error-soft cursor-pointer"
                  aria-label={`حذف ${p.label}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-bold text-text-secondary">
                کلید دسترسی (API Key)
              </span>
              <input
                type="password"
                dir="ltr"
                value={p.apiKey}
                onChange={(e) => updateProviderField(p.id, 'apiKey', e.target.value)}
                placeholder="sk-..."
                className="px-3 py-2 rounded-xl border border-border bg-surface text-[12px] text-text-primary focus:border-primary focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold text-text-secondary">نام مدل</span>
                <input
                  type="text"
                  dir="ltr"
                  value={p.model}
                  onChange={(e) => updateProviderField(p.id, 'model', e.target.value)}
                  className="px-3 py-2 rounded-xl border border-border bg-surface text-[12px] text-text-primary focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold text-text-secondary">نشانی سرور (Base URL)</span>
                <input
                  type="url"
                  dir="ltr"
                  value={p.baseUrl || ''}
                  onChange={(e) => updateProviderField(p.id, 'baseUrl', e.target.value)}
                  placeholder="https://api..."
                  className="px-3 py-2 rounded-xl border border-border bg-surface text-[12px] text-text-primary focus:border-primary focus:outline-none"
                />
              </label>
            </div>
          </div>
        ))}
      </div>

      {/* Add Custom Provider */}
      <form
        onSubmit={handleAddCustomProvider}
        className="rounded-2xl border border-dashed border-border-strong bg-canvas p-4 flex flex-col gap-3"
      >
        <h4 className="font-bold text-[14px] text-text-primary">افزودن ارائه‌دهنده دلخواه</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="نام ارائه‌دهنده (مثلاً سرویس داخلی)"
            className="px-3 py-2 rounded-xl border border-border bg-surface text-[12px] text-text-primary focus:border-primary focus:outline-none"
          />
          <input
            type="text"
            dir="ltr"
            value={newModel}
            onChange={(e) => setNewModel(e.target.value)}
            placeholder="نام مدل (مثلاً gpt-4.1)"
            className="px-3 py-2 rounded-xl border border-border bg-surface text-[12px] text-text-primary focus:border-primary focus:outline-none"
          />
          <input
            type="url"
            dir="ltr"
            value={newBaseUrl}
            onChange={(e) => setNewBaseUrl(e.target.value)}
            placeholder="https://api.example.ir/v1"
            className="px-3 py-2 rounded-xl border border-border bg-surface text-[12px] text-text-primary focus:border-primary focus:outline-none"
          />
          <input
            type="password"
            dir="ltr"
            value={newKey}
            onChange={(e) => setNewKey(e.target.value)}
            placeholder="API Key (اختیاری)"
            className="px-3 py-2 rounded-xl border border-border bg-surface text-[12px] text-text-primary focus:border-primary focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-[12px] font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن ارائه‌دهنده</span>
        </button>
      </form>

      {/* Web Search & Research Engine (Perplexity default) */}
      <div className="rounded-2xl bg-gradient-to-l from-geo-teal-soft/45 via-surface to-primary-soft/35 border border-geo-teal/35 p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <h3 className="font-bold text-[16px] text-text-primary flex items-center gap-2">
            <Search className="w-5 h-5 text-geo-teal" />
            <span>موتور جست‌وجو و تحقیق وب (پیش‌فرض: Perplexity)</span>
          </h3>
          <div className="rounded-xl bg-surface/85 border border-geo-teal/25 p-3.5 flex items-start gap-2.5 text-[12px] text-text-secondary leading-relaxed">
            <Info className="w-4 h-4 text-geo-teal shrink-0 mt-0.5" />
            <p>
              <strong className="text-text-primary">Perplexity دقیقاً چه کاری انجام می‌دهد؟</strong>{' '}
              پیش از ساخت درخت موضوعی و پرامپت مقاله، نتایج زنده وب را بررسی می‌کند، تیترهای
              به‌روز رقبا را کشف می‌کند و سؤالات واقعی کاربران را استخراج می‌کند تا ساختار خوشه‌ها و
              پرامپت‌های شما کاملاً دقیق و منطبق با جست‌وجوی واقعی باشد.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setDefaultSearchEngine('perplexity')}
            className={`p-3.5 rounded-xl border text-right cursor-pointer transition-colors ${
              defaultSearchEngine === 'perplexity'
                ? 'bg-geo-teal-soft/60 border-geo-teal'
                : 'bg-surface border-border hover:border-border-strong'
            }`}
          >
            <p className="font-bold text-[14px] text-text-primary">Perplexity (پیشنهادی)</p>
            <p className="text-[11px] text-text-secondary mt-0.5">
              تحلیل زنده وب و استخراج سؤالات واقعی کاربران برای سئو و GEO
            </p>
          </button>

          <button
            type="button"
            onClick={() => setDefaultSearchEngine('google_search')}
            className={`p-3.5 rounded-xl border text-right cursor-pointer transition-colors ${
              defaultSearchEngine === 'google_search'
                ? 'bg-primary-soft border-primary'
                : 'bg-surface border-border hover:border-border-strong'
            }`}
          >
            <p className="font-bold text-[14px] text-text-primary">جست‌وجوی گوگل (جایگزین)</p>
            <p className="text-[11px] text-text-secondary mt-0.5">
              بررسی نتایج سنتی گوگل و پیشنهادهای مرتبط
            </p>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-bold text-text-primary">
              کلید دسترسی Perplexity (API Key)
            </span>
            <input
              type="password"
              dir="ltr"
              value={perplexityApiKey}
              onChange={(e) => setPerplexityApiKey(e.target.value)}
              placeholder="pplx-..."
              className="px-3.5 py-2.5 rounded-xl border border-border bg-surface text-[12px] text-text-primary focus:border-geo-teal focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-bold text-text-primary">مدل Perplexity</span>
            <input
              type="text"
              dir="ltr"
              value={perplexityModel}
              onChange={(e) => setPerplexityModel(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-border bg-surface text-[12px] text-text-primary focus:border-geo-teal focus:outline-none"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-bold text-text-primary">
            یادداشت تنظیمات جست‌وجوی گوگل (جایگزین)
          </span>
          <input
            type="text"
            value={googleSearchNote}
            onChange={(e) => setGoogleSearchNote(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-border bg-surface text-[12px] text-text-primary focus:border-primary focus:outline-none"
          />
        </label>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleSaveAll}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[13px] font-bold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>ذخیره تنظیمات هوش مصنوعی و جست‌وجو</span>
          </button>
        </div>
      </div>
    </div>
  );
}
