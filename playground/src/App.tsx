import { AdminPage } from './pages/AdminPage';
import { useEffect, useState } from 'react';
import { OverviewPage } from './pages/OverviewPage';
import { ComponentsPage } from './pages/ComponentsPage';
import { MaterialsPage } from './pages/MaterialsPage';
import { RenderLabPage } from './pages/RenderLabPage';
import { ThemeEditorPage } from './pages/ThemeEditorPage';
import { VisualSpecPage } from './pages/VisualSpecPage';
import { applyTheme } from './pages/theme';
import type { Study } from './pages/studies';
import type { PageId } from './pages/types';

const PAGES: Array<{ id: PageId; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'components', label: 'Components' },
  { id: 'admin', label: 'Admin' },
  { id: 'materials', label: 'Materials' },
  { id: 'render-lab', label: 'Render Lab' },
  { id: 'theme-editor', label: 'Theme Editor' },
  { id: 'visual-spec', label: 'Visual Spec' },
];

export default function App() {
  const [study, setStudy] = useState<Study>(() =>
    document.documentElement.dataset.theme === 'light' ? 'salt' : 'radio',
  );
  function chooseStudy(next: Study) {
    setStudy(next);
    applyTheme(next === 'salt' ? 'light' : 'dark');
  }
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
        {page === 'overview' && (
          <OverviewPage
            onOpen={(next) => {
              chooseStudy(next);
              window.location.hash = 'components';
            }}
          />
        )}
        {page === 'components' && (
          <ComponentsPage active={specimen} study={study} onStudyChange={chooseStudy} />
        )}
        {page === 'admin' && <AdminPage />}
        {page === 'materials' && <MaterialsPage />}
        {page === 'render-lab' && <RenderLabPage />}
        {page === 'theme-editor' && <ThemeEditorPage />}
        {page === 'visual-spec' && <VisualSpecPage />}
      </main>
    </div>
  );
}
