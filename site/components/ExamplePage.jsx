import React, { useState, useEffect, useRef } from 'react';
import { ARCHAEOLOGICAL_PRESETS } from '@micropasts/dicom-viewer';
import { ApiReference } from './ApiReference';
import { CodeExamples } from './CodeExamples';

export function ExamplePage() {
  const [theme, setTheme] = useState('dark');
  const [layout, setLayout] = useState('mpr-3d');
  const [preset, setPreset] = useState('ceramic');
  const [showMetadata, setShowMetadata] = useState(false);
  const [lastEvent, setLastEvent] = useState('Waiting for viewer...');
  const viewerRef = useRef(null);

  useEffect(() => {
    const el = viewerRef.current;
    if (!el) return;

    const onLoaded = (e) => {
      const { dimensions, slicesCount, isSynthetic } = e.detail || {};
      setLastEvent(
        `dicom-loaded: ${dimensions?.join('×')} (${slicesCount} slices${isSynthetic ? ', synthetic' : ''})`
      );
    };
    const onSlice = (e) => {
      setLastEvent(`slice-change: Axial ${e.detail.axial + 1}`);
    };
    const onPreset = (e) => {
      setLastEvent(`preset-change: ${e.detail.label} (WW ${e.detail.ww} / WL ${e.detail.wl})`);
    };
    const onError = (e) => {
      setLastEvent(`dicom-error: ${e.detail.message}`);
    };

    el.addEventListener('dicom-loaded', onLoaded);
    el.addEventListener('slice-change', onSlice);
    el.addEventListener('preset-change', onPreset);
    el.addEventListener('dicom-error', onError);

    return () => {
      el.removeEventListener('dicom-loaded', onLoaded);
      el.removeEventListener('slice-change', onSlice);
      el.removeEventListener('preset-change', onPreset);
      el.removeEventListener('dicom-error', onError);
    };
  }, []);

  return (
    <main className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:px-6 lg:px-8">
      {/* Live Interactive Demo */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Example Configuration &amp; Playground</h1>
            <p className="mt-1 text-xs text-slate-400">
              Loaded with a procedural Roman-era amphora CT scan. Drag and drop your own{' '}
              <code className="font-mono">.dcm</code> files, folder, or{' '}
              <code className="font-mono">.zip</code> anytime.
            </p>
          </div>

          {/* External Host Controls demonstrating attribute reactivity */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              aria-label="Demo Theme"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-slate-200"
            >
              <option value="dark">Theme: Dark</option>
              <option value="light">Theme: Light</option>
              <option value="auto">Theme: Auto</option>
            </select>

            <select
              aria-label="Demo Layout"
              value={layout}
              onChange={(e) => setLayout(e.target.value)}
              className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-slate-200"
            >
              <option value="single">Layout: Single</option>
              <option value="mpr">Layout: MPR</option>
              <option value="mpr-3d">Layout: MPR + 3D</option>
            </select>

            <select
              aria-label="Demo Material Preset"
              value={preset}
              onChange={(e) => setPreset(e.target.value)}
              className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-slate-200"
            >
              {ARCHAEOLOGICAL_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  Preset: {p.shortLabel}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowMetadata((s) => !s)}
              className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-slate-200 hover:bg-slate-800"
            >
              {showMetadata ? 'Hide Metadata' : 'Show Metadata'}
            </button>
          </div>
        </div>

        <div className="min-h-[640px] md:h-[640px] w-full">
          <micropasts-dicom-viewer
            ref={viewerRef}
            src="synthetic://amphora"
            theme={theme}
            layout={layout}
            preset={preset}
            show-metadata={String(showMetadata)}
            className="block w-full md:h-full"
          />
        </div>

        <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2 font-mono text-[11px] text-slate-400">
          <span>DOM Event Stream: {lastEvent}</span>
          <span className="text-slate-500">ShadowRoot: open</span>
        </div>
      </section>

      <ApiReference />
      <CodeExamples />
    </main>
  );
}
