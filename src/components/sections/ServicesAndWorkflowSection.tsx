import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SERVICES, WORKFLOW_STEPS } from '../../data/content';

export interface ServicesAndWorkflowSectionProps {
  isEn: boolean;
}

export function ServicesAndWorkflowSection({ isEn }: ServicesAndWorkflowSectionProps) {
  const ArrowIcon = isEn ? ArrowRight : ArrowLeft;

  return (
    <>
      {/* ================= 4. STUDIO SERVICES (2x2 Architectural Grid) ================= */}
      <section id="services" className="flex flex-col gap-6 sm:gap-8 scroll-mt-24">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold text-primary-text">
            {isEn ? 'Studio Capabilities' : 'خدمات تخصصی استودیو'}
          </p>
          <h2 className="font-bold text-2xl sm:text-4xl text-foreground tracking-tight">
            {isEn
              ? 'Tailored Visual Solutions for Music Releases'
              : 'راهکارهای ویدیویی برای انتشار حرفه‌ای موزیک'}
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">
            {isEn
              ? 'Kinetic typography, rhythmic video cutting, and official artwork crafted specifically for artists and music producers.'
              : 'تایپوگرافی لیریک، ادیت ریتمیک و کاور آرت اختصاصی متناسب با فضا و مود هر قطعه.'}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-px bg-border border border-border rounded-2xl overflow-hidden">
          {SERVICES.map((svc) => (
            <div key={svc.num} className="bg-card p-6 sm:p-8 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2.5">
                <span className="font-display tabular-nums text-xs font-bold text-primary-text">
                  {svc.num}.
                </span>
                <h3 className="font-bold text-lg sm:text-xl text-foreground">
                  {isEn ? svc.titleEn : svc.titleFa}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {isEn ? svc.descEn : svc.descFa}
                </p>
              </div>

              <div className="pt-1">
                <a
                  href={`/order.html?plan=${svc.planId}${isEn ? '&lang=en' : ''}`}
                  className="min-h-[44px] inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-primary-text hover:underline underline-offset-4 active:scale-95 transition-transform"
                >
                  <span>{isEn ? svc.ctaEn : svc.ctaFa}</span>
                  <ArrowIcon className="size-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= 5. THREE-STEP PRODUCTION WORKFLOW ================= */}
      <section id="workflow" className="flex flex-col gap-6 sm:gap-8 scroll-mt-24">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold text-primary-text">
            {isEn ? 'Workflow' : 'مراحل همکاری'}
          </p>
          <h2 className="font-bold text-2xl sm:text-4xl text-foreground tracking-tight">
            {isEn ? 'From Track to Master in Three Steps' : 'از فایل صوتی تا خروجی نهایی در ۳ گام'}
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">
            {isEn
              ? 'A clear, transparent workflow from initial brief to final uncompressed delivery.'
              : 'روند کاری شفاف، سریع و بدون ابهام از دریافت فایل تا ارسال مستر نهایی.'}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 sm:gap-8 border-t border-border pt-8">
          {WORKFLOW_STEPS.map((item) => (
            <div key={item.step} className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <span className="font-display tabular-nums text-lg font-bold text-primary-text">
                  {item.step}
                </span>
                <div className="h-px flex-1 bg-border" aria-hidden="true" />
              </div>
              <h3 className="font-bold text-lg text-foreground">
                {isEn ? item.titleEn : item.titleFa}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {isEn ? item.descEn : item.descFa}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
