import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import './index.css';
import './harmony.css';

const rootElement = document.getElementById('root');
if (rootElement) {
  // Match the prerendered language of this page ('en' for /en/, 'fa' otherwise)
  const initialLang = document.documentElement.lang.toLowerCase().startsWith('en') ? 'en' : 'fa';
  const app = (
    <StrictMode>
      <ErrorBoundary>
        <App initialLang={initialLang} />
      </ErrorBoundary>
    </StrictMode>
  );

  if (rootElement.hasChildNodes()) {
    hydrateRoot(rootElement, app);
  } else {
    createRoot(rootElement).render(app);
  }
}
