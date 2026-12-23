import { useEffect, useState } from 'react';
import { OverviewPage } from './pages/OverviewPage';
import { ComponentsPage } from './pages/ComponentsPage';
import { MaterialsPage } from './pages/MaterialsPage';
import { RenderLabPage } from './pages/RenderLabPage';
import { ThemeEditorPage } from './pages/ThemeEditorPage';
import { VisualSpecPage } from './pages/VisualSpecPage';
import type { PageId } from './pages/types';

const PAGES: Array<{ id: PageId; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'components', label: 'Components' },
  { id: 'materials', label: 'Materials' },
  { id: 'render-lab', label: 'Render Lab' },
  { id: 'theme-editor', label: 'Theme Editor' },
  { id: 'visual-spec', label: 'Visual Spec' },
];

export default function App() {
  const [hash, setHash] = useState(window.location.hash);
  const [section, specimen] = hash.slice(1).split('/');
  const page = PAGES.find((item) => item.id === section)?.id ?? 'overview';
  useEffect(() => {
    const navigate = () => setHash(window.location.hash);
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  useEffect(() => {
    const target =
      page === 'components' && specimen ? document.getElementById('components/' + specimen) : null;
    if (target) target.scrollIntoView({ block: 'center' });
    else window.scrollTo(0, 0);
  }, [page, specimen]);

  return (
    <div className="pg-app">
      <nav className="pg-nav" aria-label="Playground 导航">
        <a href="#overview" className="pg-nav__brand">
          <svg
            aria-hidden="true"
            width="34"
            height="34"
            viewBox="0 0 40 40"
            fill="none"
            stroke="currentColor"
          >
            <circle cx="20" cy="20" r="15" />
            <circle cx="20" cy="20" r="12" strokeDasharray="1 3" />
            <path d="M20 0 23 17 40 20 23 23 20 40 17 23 0 20 17 17Z" fill="currentColor" />
            <path d="M6 6 34 34M6 34 34 6" />
          </svg>
          Archive UI
        </a>
        <ul className="pg-nav__list">
          {PAGES.map(({ id, label }) => (
            <li key={id}>
              <button
                type="button"
                className={page === id ? 'pg-nav__item pg-nav__item--active' : 'pg-nav__item'}
                aria-current={page === id ? 'page' : undefined}
                onClick={() => {
                  window.location.hash = id;
                  window.scrollTo(0, 0);
                }}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <main className="pg-main">
        {page === 'overview' && <OverviewPage />}
        {page === 'components' && <ComponentsPage active={specimen} />}
        {page === 'materials' && <MaterialsPage />}
        {page === 'render-lab' && <RenderLabPage />}
        {page === 'theme-editor' && <ThemeEditorPage />}
        {page === 'visual-spec' && <VisualSpecPage />}
      </main>
    </div>
  );
}
