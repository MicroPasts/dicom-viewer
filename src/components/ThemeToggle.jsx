import React from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';

export function ThemeToggle({ theme, onChange }) {
  const cycleTheme = () => {
    const next = theme === 'dark' ? 'light' : theme === 'light' ? 'auto' : 'dark';
    onChange?.(next);
  };

  const Icon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor;
  const label =
    theme === 'dark' ? 'Theme: Dark' : theme === 'light' ? 'Theme: Light' : 'Theme: Auto';

  return (
    <button
      type="button"
      onClick={cycleTheme}
      title={`${label} (click to switch)`}
      aria-label={label}
      className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 transition-colors"
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      <span className="hidden xl:inline capitalize">{theme}</span>
    </button>
  );
}
