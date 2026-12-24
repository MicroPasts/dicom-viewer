import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { ExamplePage } from './components/ExamplePage';
import { DocsPage } from './components/DocsPage';
import { FullScreenViewerPage } from './components/FullScreenViewerPage';

const VALID_ROUTES = new Set(['#/', '#/example', '#/docs', '#/viewer']);

const SITE_URL = 'https://micropasts.github.io/dicom-viewer/';

const ROUTE_META = {
  '#/': {
    title: 'MicroPasts DICOM Viewer — Archaeological & Museum CT Viewer',
    description:
      'Zero-backend Shadow DOM web component and React library for inspecting archaeological, osteological, and museum DICOM CT scans with linked 2D MPR, 3D volume rendering, and heritage paradata.',
  },
  '#/viewer': {
    title: 'Full-Screen Viewer — MicroPasts DICOM Viewer',
    description:
      'Interactive full-viewport archaeological DICOM CT viewer with linked Axial, Sagittal, and Coronal MPR slices, 3D volume rendering, measurements, and mesh export.',
  },
  '#/example': {
    title: 'Example Config & API — MicroPasts DICOM Viewer',
    description:
      'Interactive playground, live DOM event stream, HTML/React code snippets, and complete API reference for <micropasts-dicom-viewer>.',
  },
  '#/docs': {
    title: 'Documentation — MicroPasts DICOM Viewer',
    description:
      'Installation guide, VTK.js architecture, archaeological material presets, heritage paradata, and developer documentation for @micropasts/dicom-viewer.',
  },
};

function setMetaTag(selector, content) {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute('content', content);
}

function normalizeHash() {
  const h = window.location.hash || '#/';
  return VALID_ROUTES.has(h) ? h : '#/';
}

export default function App() {
  const [route, setRoute] = useState(normalizeHash);
  const [dark, setDark] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    setMetaTag('meta[name="theme-color"]', dark ? '#020617' : '#f8fafc');
  }, [dark]);

  useEffect(() => {
    const meta = ROUTE_META[route] || ROUTE_META['#/'];
    document.title = meta.title;
    setMetaTag('meta[name="description"]', meta.description);
    setMetaTag('meta[property="og:title"]', meta.title);
    setMetaTag('meta[property="og:description"]', meta.description);
    setMetaTag('meta[property="og:url"]', route === '#/' ? SITE_URL : `${SITE_URL}${route}`);
    setMetaTag('meta[name="twitter:title"]', meta.title);
    setMetaTag('meta[name="twitter:description"]', meta.description);
  }, [route]);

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
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a] transition-colors duration-200 dark:bg-[#020617] dark:text-[#f1f5f9]">
      <Navbar
        currentRoute={route}
        onNavigate={navigate}
        dark={dark}
        onToggleDark={() => setDark((d) => !d)}
      />

      {route === '#/' && <HomePage onNavigate={navigate} />}
      {route === '#/example' && <ExamplePage siteDark={dark} />}
      {route === '#/docs' && <DocsPage />}
      {route === '#/viewer' && <FullScreenViewerPage siteDark={dark} />}

      {route !== '#/viewer' && (
        <footer className="bg-[#2c1f6d] text-[#e8efe8] dark:bg-[#110e2a]">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={`${import.meta.env.BASE_URL}logos/micropasts-logo.jpg`}
                  alt=""
                  className="h-9 w-9 shrink-0 rounded-md object-cover"
                />
                <div>
                  <div className="font-display text-lg font-extrabold tracking-tight text-white">
                    micro<span className="font-medium">pasts</span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#ddd9ef]">
                    Open-source archaeological &amp; museum CT viewer · Browser-first · Shadow DOM
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-5 font-mono text-[11px] text-[#cbc5e8]">
                <a
                  href="https://github.com/micropasts/dicom-viewer"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#f0c77e] transition-colors"
                >
                  GitHub ↗
                </a>
                <a
                  href="https://www.npmjs.com/package/@micropasts/dicom-viewer"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#f0c77e] transition-colors"
                >
                  npm ↗
                </a>
                <a
                  href="https://linked.art/"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#f0c77e] transition-colors"
                >
                  Linked Art ↗
                </a>
              </div>
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[#554790] pt-5 font-mono text-[10px] uppercase tracking-wider text-[#cbc5e8]">
              <span>© MICROPASTS · MADE FOR OPEN CULTURAL HERITAGE · MIT</span>
              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="hover:text-[#f0c77e] transition-colors"
              >
                Back to top ↑
              </a>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
