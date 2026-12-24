import React from 'react';
import { Home, Sliders, BookOpen, Maximize2, Moon, Sun } from 'lucide-react';

const NAV_ITEMS = [
  { route: '#/', label: 'Overview', icon: Home },
  { route: '#/example', label: 'Example Config', icon: Sliders },
  { route: '#/docs', label: 'Documentation', icon: BookOpen },
  { route: '#/viewer', label: 'Full-Screen Viewer', icon: Maximize2 },
];

export function Navbar({ currentRoute, onNavigate, dark, onToggleDark }) {
  return (
    <nav
      aria-label="Primary Navigation"
      className="sticky top-0 z-50 border-b border-[#e2e8f0] bg-white/95 backdrop-blur dark:border-[#1e293b] dark:bg-[#0f172a]/95"
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 min-w-0">
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#/');
            }}
            className="flex items-center gap-2.5 text-[#0f172a] dark:text-[#f1f5f9]"
          >
            <img
              src={`${import.meta.env.BASE_URL}logos/micropasts-logo.jpg`}
              alt=""
              className="h-9 w-9 shrink-0 rounded-md object-cover shadow-sm"
            />
            <span className="flex flex-col leading-none">
              <span className="font-display text-sm font-extrabold tracking-tight">
                micro<span className="font-medium">pasts</span>
              </span>
              <span className="mt-0.5 font-mono text-[9px] font-semibold uppercase tracking-widest text-[#64748b] dark:text-[#a7b5ca]">
                DICOM VIEWER
              </span>
            </span>
          </a>

          <span className="hidden lg:inline-flex items-center gap-1.5 rounded border border-[#e2e8f0] px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-wider text-[#475569] dark:border-[#1e293b] dark:text-[#cbd5e1]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#818cf8]" aria-hidden="true" />
            Open Cultural Heritage Tooling
          </span>
        </div>

        <div className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentRoute === item.route;
            return (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.route);
                }}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#eef2ff] text-[#4338ca] dark:bg-indigo-500/15 dark:text-[#a5b4fc]'
                    : 'text-[#475569] hover:text-[#94621e] dark:text-[#cbd5e1] dark:hover:text-[#f0c77e]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{item.label}</span>
              </a>
            );
          })}

          <span className="mx-1.5 h-5 w-px bg-[#e2e8f0] dark:bg-[#1e293b]" aria-hidden="true" />

          <button
            type="button"
            onClick={onToggleDark}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center justify-center rounded-md p-1.5 text-[#0f172a] hover:bg-[#f1f5f9] dark:text-[#f1f5f9] dark:hover:bg-[#1e293b] transition-colors"
          >
            {dark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>
    </nav>
  );
}
