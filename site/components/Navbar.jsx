import React from 'react';
import { Home, Sliders, BookOpen, Maximize2 } from 'lucide-react';

const NAV_ITEMS = [
  { route: '#/', label: 'Overview', icon: Home },
  { route: '#/example', label: 'Example Config', icon: Sliders },
  { route: '#/docs', label: 'Documentation', icon: BookOpen },
  { route: '#/viewer', label: 'Full-Screen Viewer', icon: Maximize2 },
];

export function Navbar({ currentRoute, onNavigate }) {
  return (
    <nav
      aria-label="Primary Navigation"
      className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur"
    >
      <div className="mx-auto flex h-12 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('#/');
          }}
          className="flex items-center gap-2 text-sm font-semibold tracking-tight text-white"
        >
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-amber-500/15 text-xs font-bold text-amber-400">
            μP
          </span>
          <span>@micropasts/dicom-viewer</span>
        </a>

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
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-amber-500/15 text-amber-300'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{item.label}</span>
              </a>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
