import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { ExamplePage } from './components/ExamplePage';
import { DocsPage } from './components/DocsPage';
import { FullScreenViewerPage } from './components/FullScreenViewerPage';

const VALID_ROUTES = new Set(['#/', '#/example', '#/docs', '#/viewer']);

function normalizeHash() {
  const h = window.location.hash || '#/';
  return VALID_ROUTES.has(h) ? h : '#/';
}

export default function App() {
  const [route, setRoute] = useState(normalizeHash);

  useEffect(() => {
    const onHashChange = () => setRoute(normalizeHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (nextRoute) => {
    if (window.location.hash !== nextRoute) {
      window.location.hash = nextRoute;
    }
    setRoute(nextRoute);
    window.scrollTo(0, 0);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar currentRoute={route} onNavigate={navigate} />

      {route === '#/' && <HomePage onNavigate={navigate} />}
      {route === '#/example' && <ExamplePage />}
      {route === '#/docs' && <DocsPage />}
      {route === '#/viewer' && <FullScreenViewerPage />}

      {route !== '#/viewer' && (
        <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500">
          @micropasts/dicom-viewer · Open-Source Archaeological &amp; Museum CT Viewer · MPL-2.0
        </footer>
      )}
    </div>
  );
}
