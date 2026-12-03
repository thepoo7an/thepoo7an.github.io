import type { UIEvent } from 'react';
import { Check } from 'lucide-react';
import { PRICING_PACKAGES, planById } from '../../data/content';

export interface PricingSectionProps {
  isEn: boolean;
  activePriceIndex: number;
  onPricingScroll: (e: UIEvent<HTMLDivElement>) => void;
}

export function PricingSection({ isEn, activePriceIndex, onPricingScroll }: PricingSectionProps) {
  return (
    <section id="pricing" className="flex flex-col gap-6 sm:gap-8 scroll-mt-24">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold text-primary-text">
          {isEn ? 'Pricing' : 'تعرفه‌ها و بسته‌ها'}
        </p>
        <h2 className="font-bold text-2xl sm:text-4xl text-foreground tracking-tight">
          {isEn
            ? 'Choose the Right Package for Your Release'
            : 'پکیج مناسب پروژه‌تان را انتخاب کنید'}
        </h2>
        <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">
          {isEn
            ? 'Transparent base pricing; final scope and fee are confirmed upfront before starting.'
            : 'قیمت پایه شفاف است؛ هزینه قطعی پس از بررسی فایل و پیش از شروع کار مشخص می‌شود.'}
        </p>
      </div>

      <div
        className="price-grid grid md:grid-cols-3 gap-6 items-stretch"
        onScroll={onPricingScroll}
      >
        {PRICING_PACKAGES.map((pkg) => {
          const plan = planById(pkg.planId);
          const popular = Boolean(pkg.popular);
          return (
            <article
              key={pkg.planId}
              className={
                popular
                  ? 'rounded-2xl bg-card text-card-foreground border-2 border-primary p-6 sm:p-7 flex flex-col justify-between h-full gap-6 shadow-token-md'
                  : 'rounded-2xl bg-card text-card-foreground border border-border p-6 sm:p-7 flex flex-col justify-between h-full gap-6'
              }
            >
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  {popular && (
                    <span className="text-xs font-semibold text-primary-text">
                      {isEn ? pkg.badgeEn : pkg.badgeFa}
                    </span>
                  )}
                  <h3 className="font-bold text-xl text-foreground">
                    {isEn ? pkg.titleEn : pkg.titleFa}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {isEn ? pkg.subtitleEn : pkg.subtitleFa}
                  </p>
                </div>

                <div className="py-4 border-y border-border flex flex-col gap-1">
                  <strong className="tabular-nums text-2xl sm:text-3xl font-extrabold text-foreground">
                    {plan ? (isEn ? plan.priceEn : plan.priceFa) : ''}
                  </strong>
                  <span
                    className={
                      popular
                        ? 'text-xs text-primary-text font-medium'
                        : 'text-xs text-muted-foreground'
                    }
                  >
                    {isEn ? pkg.turnaroundEn : pkg.turnaroundFa}
                  </span>
                </div>

                <ul
                  className={`text-sm flex flex-col gap-2.5 list-none p-0 ${
                    popular ? 'text-foreground' : 'text-muted-foreground'
                  }`}
                >
                  {(isEn ? pkg.featuresEn : pkg.featuresFa).map((feature) => (
                    <li key={feature} className="flex items-center gap-2.5">
                      <Check className="size-4 text-primary-text shrink-0" aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href={`/order.html?plan=${pkg.planId}${isEn ? '&lang=en' : ''}`}
                className={
                  popular
                    ? 'font-semibold rounded-xl bg-primary text-primary-foreground hover:opacity-90 text-sm px-6 min-h-[48px] flex items-center justify-center transition-all active:scale-95 whitespace-nowrap'
                    : 'font-semibold rounded-xl bg-secondary hover:bg-accent text-secondary-foreground text-sm px-6 min-h-[48px] flex items-center justify-center transition-colors border border-border active:scale-95 whitespace-nowrap'
                }
              >
                {isEn ? pkg.ctaEn : pkg.ctaFa}
              </a>
            </article>
          );
        })}
      </div>

      {/* Mobile Carousel Indicator Dots */}
      <div className="carousel-dots md:hidden" aria-hidden="true">
        {PRICING_PACKAGES.map((pkg, i) => (
          <span key={pkg.planId} className={activePriceIndex === i ? 'active' : ''} />
        ))}
      </div>
    </section>
  );
}
