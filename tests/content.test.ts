import { describe, expect, it } from 'vitest';
import {
  PLANS,
  PRICING_PACKAGES,
  SERVICES,
  WORKFLOW_STEPS,
  SITE_FAQS,
  ORDER_FAQS,
  IRR_PER_TOMAN,
  planById,
  planPriceIrr,
  buildStructuredData,
} from '../src/data/content';

describe('PLANS integrity', () => {
  it('contains the five canonical plans with unique ids', () => {
    expect(PLANS.map((p) => p.id)).toEqual(['lyric', 'video', 'monthly', 'cover', 'custom']);
  });

  it('has unique order-form option values (priceMap keys)', () => {
    const values = PLANS.map((p) => p.optionValueFa);
    expect(new Set(values).size).toBe(values.length);
  });

  it('prices every plan except the custom quote', () => {
    for (const p of PLANS) {
      if (p.id === 'custom') {
        expect(p.priceToman).toBeNull();
      } else {
        expect(p.priceToman).toBeGreaterThan(0);
      }
    }
  });

  it('resolves plans by id and converts Toman to IRR', () => {
    const lyric = planById('lyric');
    expect(lyric).toBeDefined();
    expect(planPriceIrr(lyric!)).toBe(150000 * IRR_PER_TOMAN);
    expect(planPriceIrr(planById('custom')!)).toBeNull();
    expect(planById('nope')).toBeUndefined();
  });
});

describe('derived collections', () => {
  it('exposes 3 pricing packages in display order (video is popular)', () => {
    expect(PRICING_PACKAGES.map((p) => p.planId)).toEqual(['lyric', 'video', 'monthly']);
    expect(PRICING_PACKAGES.find((p) => p.popular)?.planId).toBe('video');
  });

  it('exposes 4 services numbered 01-04 and 3 workflow steps', () => {
    expect(SERVICES.map((s) => s.num)).toEqual(['01', '02', '03', '04']);
    expect(WORKFLOW_STEPS.map((s) => s.step)).toEqual(['01', '02', '03']);
  });

  it('ships bilingual FAQs (6 site, 5 order)', () => {
    expect(SITE_FAQS).toHaveLength(6);
    expect(ORDER_FAQS.map((f) => f.id)).toEqual([
      'audio',
      'delivery',
      'concept',
      'revisions',
      'payment',
    ]);
    for (const f of [...SITE_FAQS, ...ORDER_FAQS]) {
      expect(f.qFa.length).toBeGreaterThan(0);
      expect(f.qEn.length).toBeGreaterThan(0);
      expect(f.aFa.length).toBeGreaterThan(0);
      expect(f.aEn.length).toBeGreaterThan(0);
    }
  });
});

describe('buildStructuredData', () => {
  it('keeps the canonical IRR price range on ProfessionalService', () => {
    const { graph } = buildStructuredData('fa');
    const service = graph.find((n) => n['@type'] === 'ProfessionalService') as {
      priceRange: string;
    };
    expect(service.priceRange).toBe('1500000-10000000 IRR');
  });

  it('localizes the FAQPage per language', () => {
    const fa = buildStructuredData('fa').faqPage as { mainEntity: { name: string }[] };
    const en = buildStructuredData('en').faqPage as { mainEntity: { name: string }[] };
    expect(fa.mainEntity).toHaveLength(6);
    expect(en.mainEntity).toHaveLength(6);
    expect(fa.mainEntity[0].name).toBe(SITE_FAQS[0].qFa);
    expect(en.mainEntity[0].name).toBe(SITE_FAQS[0].qEn);
  });

  it('prices Service offers in IRR matching each plan', () => {
    const { graph } = buildStructuredData('en');
    const services = graph.filter((n) => n['@type'] === 'Service') as {
      '@id': string;
      offers: { price: string; priceCurrency: string };
    }[];
    expect(services.length).toBeGreaterThanOrEqual(3);
    for (const s of services) {
      const planId = String(s['@id']).split('#service-')[1];
      const plan = planById(planId);
      expect(plan).toBeDefined();
      expect(s.offers.priceCurrency).toBe('IRR');
      expect(Number(s.offers.price)).toBe(planPriceIrr(plan!));
    }
  });
});
