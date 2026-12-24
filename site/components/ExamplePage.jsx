import React, { useState, useEffect, useRef } from 'react';
import { ARCHAEOLOGICAL_PRESETS } from '@micropasts/dicom-viewer';
import { ApiReference } from './ApiReference';
import { CodeExamples } from './CodeExamples';

export function ExamplePage({ siteDark = false }) {
  const [theme, setTheme] = useState(siteDark ? 'dark' : 'light');
  const [layout, setLayout] = useState('mpr-3d');
  const [preset, setPreset] = useState('ceramic');
  const [showMetadata, setShowMetadata] = useState(false);
  const [lastEvent, setLastEvent] = useState('Waiting for viewer...');
  const viewerRef = useRef(null);

  useEffect(() => {
    setTheme(siteDark ? 'dark' : 'light');
  }, [siteDark]);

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
            <div className="flex items-center gap-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#4338ca] dark:text-[#a5b4fc]">
              <span className="h-px w-6 bg-[#4338ca] dark:bg-[#a5b4fc]" aria-hidden="true" />
              <span>Interactive Playground</span>
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0f172a] dark:text-[#f1f5f9]">
              Example Configuration &amp; Playground
            </h1>
            <p className="mt-1 text-xs text-[#475569] dark:text-[#cbd5e1]">
              Loaded with a procedural Roman-era amphora CT scan. Drag and drop your own{' '}
              <code className="font-mono text-[#94621e] dark:text-[#f0c77e]">.dcm</code> files, folder, or{' '}
              <code className="font-mono text-[#94621e] dark:text-[#f0c77e]">.zip</code> anytime.
            </p>
          </div>

          {/* External Host Controls demonstrating attribute reactivity */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              aria-label="Demo Theme"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="rounded-[3px] border border-[#e2e8f0] bg-white px-2.5 py-1.5 text-[#0f172a] dark:border-[#1e293b] dark:bg-[#0f172a] dark:text-[#f1f5f9]"
            >
              <option value="dark">Theme: Dark</option>
              <option value="light">Theme: Light</option>
              <option value="auto">Theme: Auto</option>
            </select>

            <select
              aria-label="Demo Layout"
              value={layout}
              onChange={(e) => setLayout(e.target.value)}
              className="rounded-[3px] border border-[#e2e8f0] bg-white px-2.5 py-1.5 text-[#0f172a] dark:border-[#1e293b] dark:bg-[#0f172a] dark:text-[#f1f5f9]"
            >
              <option value="single">Layout: Single</option>
              <option value="mpr">Layout: MPR</option>
              <option value="mpr-3d">Layout: MPR + 3D</option>
            </select>

            <select
              aria-label="Demo Material Preset"
              value={preset}
              onChange={(e) => setPreset(e.target.value)}
              className="rounded-[3px] border border-[#e2e8f0] bg-white px-2.5 py-1.5 text-[#0f172a] dark:border-[#1e293b] dark:bg-[#0f172a] dark:text-[#f1f5f9]"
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
              className="rounded-[3px] border border-[#e2e8f0] bg-white px-2.5 py-1.5 font-medium text-[#0f172a] hover:bg-[#f1f5f9] dark:border-[#1e293b] dark:bg-[#0f172a] dark:text-[#f1f5f9] dark:hover:bg-[#1e293b]"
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

        <div className="flex items-center justify-between border border-[#e2e8f0] bg-white px-3 py-2 font-mono text-[11px] text-[#475569] dark:border-[#1e293b] dark:bg-[#0f172a] dark:text-[#cbd5e1]">
          <span>DOM Event Stream: {lastEvent}</span>
          <span className="text-[#64748b] dark:text-[#a7b5ca]">ShadowRoot: open</span>
        </div>
      </section>

      <ApiReference />
      <CodeExamples />
    </main>
  );
}
