import { renderToString } from 'react-dom/server';
import { App } from './App';

export function render(lang: 'fa' | 'en' = 'fa'): string {
  return renderToString(<App initialLang={lang} />);
}

export { buildStructuredData, SITE_META } from './data/content';
export { PLANS, ORDER_FAQS } from './data/content';
