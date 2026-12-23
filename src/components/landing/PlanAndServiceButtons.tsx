'use client';

import { useRouter } from 'next/navigation';
import { ShoppingCart } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { PlanCatalogItem, ServiceCatalogItem } from '@/data/catalog';

export function AddPlanButton({ plan }: { plan: PlanCatalogItem }) {
  const router = useRouter();
  const { setCartPlan } = useApp();

  return (
    <button
      type="button"
      onClick={() => {
        setCartPlan({
          plan: plan.plan,
          title: plan.title,
          monthlyPriceToman: plan.monthlyPriceToman,
          quotaTotal: plan.quotaTotal,
          description: plan.description,
        });
        router.push('/cart');
      }}
      className={`w-full text-center px-4 py-2.5 rounded-xl text-[13px] font-bold transition-colors cursor-pointer ${
        plan.featured
          ? 'bg-primary hover:bg-primary-hover text-on-primary shadow-sm'
          : 'border border-border bg-canvas hover:bg-surface-subtle text-text-primary'
      }`}
    >
      {plan.plan === 'رایگان' ? 'شروع با پلن رایگان' : `انتخاب پلن ${plan.title}`}
    </button>
  );
}

export function AddServiceButton({ service }: { service: ServiceCatalogItem }) {
  const router = useRouter();
  const { addCartService } = useApp();

  return (
    <button
      type="button"
      onClick={() => {
        addCartService({
          id: service.id,
          name: service.name,
          description: service.shortDesc,
          priceToman: service.basePriceToman,
          timeline: service.timeline,
        });
        router.push('/cart');
      }}
      className="inline-flex items-center justify-center gap-1.5 w-full mt-auto px-3 py-2 rounded-xl border border-border bg-surface hover:border-primary text-[12px] font-bold text-primary transition-colors cursor-pointer"
    >
      <ShoppingCart className="w-3.5 h-3.5" />
      <span>افزودن به سبد خرید</span>
    </button>
  );
}
