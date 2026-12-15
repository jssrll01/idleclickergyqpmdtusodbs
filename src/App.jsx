import { lazy, Suspense, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import AppShell from './components/AppShell.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import PageSkeleton from './components/Skeleton.jsx';
import PendingPage from './components/PendingPage.jsx';
import { ROUTES } from './lib/routes.js';

const loaders = import.meta.glob('./pages/*.jsx');
const PAGES = {};
for (const r of ROUTES) {
  const load = loaders['./pages/' + r.file + '.jsx'];
  PAGES[r.path] = lazy(load || (() => Promise.resolve({ default: PendingPage })));
}

function RoutedPages() {
  const loc = useLocation();
  useEffect(() => {
    const el = document.getElementById('main');
    if (el) el.scrollTo(0, 0);
  }, [loc.pathname]);
  return (
    <ErrorBoundary key={loc.pathname}>
      <Suspense fallback={<PageSkeleton />}>
        <div className="page" key={loc.pathname}>
          <Routes location={loc}>
            {ROUTES.map((r) => {
              const Page = PAGES[r.path];
              return <Route key={r.path} path={r.path} element={<Page />} />;
            })}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Suspense>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AppShell>
        <RoutedPages />
      </AppShell>
    </HashRouter>
  );
}
