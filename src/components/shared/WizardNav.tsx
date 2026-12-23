'use client';

import Link from 'next/link';
import { Check, ArrowRight, ArrowLeft } from 'lucide-react';
import { toPersianDigits } from '@/utils/format';

export const WIZARD_STEPS = [
  { id: 1, href: '/setup', label: 'سایت و کتابچه برند', shortLabel: 'برند' },
  { id: 2, href: '/keywords', label: 'کلیدواژه و سرچ کنسول', shortLabel: 'کلیدواژه' },
  { id: 3, href: '/clusters', label: 'درخت موضوعی و پرامپت', shortLabel: 'درخت و پرامپت' },
  { id: 4, href: '/studio', label: 'تولید محتوا و تصویر', shortLabel: 'تولید محتوا' },
  { id: 5, href: '/publishing', label: 'معرفی سایت و انتشار', shortLabel: 'انتشار' },
] as const;

export function WizardStepper({ currentStep }: { currentStep: 1 | 2 | 3 | 4 | 5 }) {
  return (
    <nav
      aria-label="مراحل تولید محتوا"
      className="bg-surface border border-border rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 overflow-x-auto"
    >
      <ol className="flex items-center justify-between gap-2 min-w-[520px] sm:min-w-0">
        {WIZARD_STEPS.map((step, index) => {
          const isActive = step.id === currentStep;
          const isDone = step.id < currentStep;
          return (
            <li key={step.href} className="flex items-center flex-1 last:flex-none min-w-0">
              <Link
                href={step.href}
                aria-current={isActive ? 'step' : undefined}
                className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-[12px] transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-primary-soft text-primary font-bold'
                    : isDone
                      ? 'text-on-geo-teal-soft font-medium hover:bg-geo-teal-soft/50'
                      : 'text-text-muted hover:text-text-primary hover:bg-canvas'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums ${
                    isActive
                      ? 'bg-primary text-on-primary'
                      : isDone
                        ? 'bg-geo-teal text-on-geo-teal'
                        : 'bg-canvas border border-border text-text-secondary'
                  }`}
                >
                  {isDone ? <Check className="w-3.5 h-3.5" /> : toPersianDigits(step.id)}
                </span>
                <span className="hidden lg:inline">{step.label}</span>
                <span className="lg:hidden">{step.shortLabel}</span>
              </Link>
              {index < WIZARD_STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`flex-1 h-px mx-2 min-w-[16px] ${
                    isDone ? 'bg-geo-teal/60' : 'bg-border'
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

interface WizardBottomBarProps {
  prevHref?: string;
  prevLabel?: string;
  nextHref?: string;
  nextLabel?: string;
  onNext?: () => void;
  nextDisabled?: boolean;
}

export function WizardBottomBar({
  prevHref,
  prevLabel = 'گام قبلی',
  nextHref,
  nextLabel = 'ذخیره و ادامه به گام بعد',
  onNext,
  nextDisabled,
}: WizardBottomBarProps) {
  return (
    <div className="bg-surface border border-border rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mt-1">
      <div>
        {prevHref ? (
          <Link
            href={prevHref}
            className="inline-flex items-center justify-center gap-1.5 w-full sm:w-auto px-4 py-2.5 rounded-xl border border-border bg-canvas hover:bg-surface-subtle text-[13px] font-medium text-text-primary transition-colors whitespace-nowrap"
          >
            <ArrowRight className="w-4 h-4 shrink-0" />
            <span>{prevLabel}</span>
          </Link>
        ) : (
          <span className="hidden sm:inline-block" />
        )}
      </div>

      <div>
        {onNext ? (
          <button
            type="button"
            disabled={nextDisabled}
            onClick={onNext}
            className="inline-flex items-center justify-center gap-1.5 w-full sm:w-auto px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-50 text-on-primary text-[13px] font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{nextLabel}</span>
            <ArrowLeft className="w-4 h-4 shrink-0" />
          </button>
        ) : nextHref ? (
          <Link
            href={nextHref}
            className="inline-flex items-center justify-center gap-1.5 w-full sm:w-auto px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-[13px] font-bold transition-colors whitespace-nowrap"
          >
            <span>{nextLabel}</span>
            <ArrowLeft className="w-4 h-4 shrink-0" />
          </Link>
        ) : null}
      </div>
    </div>
  );
}
