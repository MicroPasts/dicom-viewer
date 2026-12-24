import React, { useState } from 'react';
import {
  Terminal,
  ShieldCheck,
  Layers,
  Box,
  Download,
  Ruler,
  FileText,
  Maximize2,
  Sliders,
  BookOpen,
  ArrowRight,
  Copy,
  Check,
  ExternalLink,
  Database,
} from 'lucide-react';
import viewerScreenshot from '../assets/viewer-screenshot.png';

const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Zero-Backend & Shadow DOM',
    description:
      'Open Shadow DOM with adoptedStyleSheets CSS isolation. Local .dcm files, folders, and .zip archives stay 100% in-browser.',
    color: 'text-[#4338ca] dark:text-[#a5b4fc]',
  },
  {
    icon: Layers,
    title: 'Linked 2D MPR & Crosshairs',
    description:
      'Synchronized Axial, Sagittal, and Coronal slice viewports powered by VTK.js with wheel scrubbing, invert, rotate, and window/level.',
    color: 'text-[#94621e] dark:text-[#f0c77e]',
  },
  {
    icon: Box,
    title: 'Archaeological Material Presets',
    description:
      'Tuned 2D HU windowing & 3D volume transfer functions for Bone, Ceramic, Metal (beam-hardening), Organic/Mummy, and Geo Cores.',
    color: 'text-[#4338ca] dark:text-[#a5b4fc]',
  },
  {
    icon: Download,
    title: '3D Mesh Export (GLB / STL / OBJ)',
    description:
      'Extract calibrated isosurface meshes in-browser via Marching Cubes and download directly for 3D printing or @micropasts/glb-model-viewer.',
    color: 'text-[#94621e] dark:text-[#f0c77e]',
  },
  {
    icon: Ruler,
    title: 'Physical Measurements',
    description:
      'Calibrated length (mm), angle (°), and ROI Hounsfield Unit (HU) intensity probing derived from DICOM PixelSpacing and SliceThickness.',
    color: 'text-[#4338ca] dark:text-[#a5b4fc]',
  },
  {
    icon: FileText,
    title: 'DICOM Tags & Heritage Paradata',
    description:
      'Collapsible metadata drawer grouping Study, Series, Acquisition, Pixel Geometry, Scanner tags, plus a dedicated Heritage Paradata tab.',
    color: 'text-[#94621e] dark:text-[#f0c77e]',
  },
];

export function HomePage({ onNavigate }) {
  const [copied, setCopied] = useState(false);

  const copyInstall = async () => {
    await navigator.clipboard.writeText('npm install @micropasts/dicom-viewer');
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div id="top" className="min-h-[calc(100vh-3.5rem)] bg-[#f8fafc] text-[#0f172a] dark:bg-[#020617] dark:text-[#f1f5f9]">
      {/* Hero */}
      <section className="border-b border-[#e2e8f0] bg-white dark:border-[#1e293b] dark:bg-[#020617]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#4338ca] dark:text-[#a5b4fc]">
              <span className="h-px w-6 bg-[#4338ca] dark:bg-[#a5b4fc]" aria-hidden="true" />
              <span>MicroPasts Digital Heritage Toolkit</span>
              <span className="text-[#64748b] dark:text-[#a7b5ca]">· MIT Open Source</span>
            </div>

            <h1 className="mt-5 font-display text-4xl font-bold tracking-[-0.04em] text-[#0f172a] dark:text-[#f1f5f9] sm:text-5xl">
              Archaeological &amp; Museum <span className="text-[#4338ca] dark:text-[#a5b4fc]">DICOM CT</span> Viewer
              <span className="text-[#c1995d]">.</span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#475569] dark:text-[#cbd5e1]">
              A modular, zero-backend Web Component (
              <code className="font-mono text-sm text-[#94621e] dark:text-[#f0c77e]">
                &lt;micropasts-dicom-viewer&gt;
              </code>
              ) and React library for inspecting osteological remains, ceramic vessels, metal
              artifacts, mummified textiles, and geological cores directly in the browser.
            </p>

            {/* Primary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('#/viewer')}
                className="inline-flex items-center gap-2 rounded-[3px] bg-[#4338ca] px-5 py-3 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#312e81]"
              >
                <Maximize2 className="h-4 w-4" />
                Launch Full-Screen Viewer
              </button>

              <button
                type="button"
                onClick={() => onNavigate('#/example')}
                className="inline-flex items-center gap-2 rounded-[3px] border border-[#e2e8f0] bg-white px-4 py-3 text-xs font-semibold text-[#0f172a] transition-colors hover:border-[#4338ca]/40 hover:text-[#94621e] dark:border-[#1e293b] dark:bg-[#0f172a] dark:text-[#f1f5f9] dark:hover:text-[#f0c77e]"
              >
                <Sliders className="h-4 w-4 text-[#4338ca] dark:text-[#a5b4fc]" />
                Example Config &amp; API
              </button>

              <button
                type="button"
                onClick={() => onNavigate('#/docs')}
                className="inline-flex items-center gap-2 rounded-[3px] border border-[#e2e8f0] bg-white px-4 py-3 text-xs font-semibold text-[#0f172a] transition-colors hover:border-[#4338ca]/40 hover:text-[#94621e] dark:border-[#1e293b] dark:bg-[#0f172a] dark:text-[#f1f5f9] dark:hover:text-[#f0c77e]"
              >
                <BookOpen className="h-4 w-4 text-[#94621e] dark:text-[#f0c77e]" />
                Documentation
              </button>
            </div>

            {/* Install snippet */}
            <div className="mt-6 inline-flex items-center gap-3 rounded border border-[#e2e8f0] bg-[#f1f5f9] px-3.5 py-2 font-mono text-xs text-[#94621e] dark:border-[#1e293b] dark:bg-[#0f172a] dark:text-[#f0c77e]">
              <Terminal className="h-3.5 w-3.5 text-[#64748b] dark:text-[#a7b5ca]" />
              <span>npm install @micropasts/dicom-viewer</span>
              <button
                type="button"
                onClick={copyInstall}
                aria-label="Copy install command"
                className="ml-1 rounded p-1 text-[#64748b] hover:bg-white hover:text-[#0f172a] dark:text-[#a7b5ca] dark:hover:bg-[#1e293b] dark:hover:text-white"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {/* Viewer Screenshot Preview — Linked Art Toolkit framed showcase */}
          <figure className="relative mt-12 overflow-hidden border border-[#e0e7ff] bg-[#eef2ff] p-5 sm:p-7 dark:border-[#1e293b] dark:bg-[#11172e]">
            <div className="mp-grid-backdrop pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
            <div className="relative mb-3 flex items-center justify-between font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-[#4b5282] dark:text-[#a5b4fc]">
              <span>THE VOLUME, RECONSTRUCTED</span>
              <span>FIG. 01 — MPR + 3D VIEWER</span>
            </div>

            <div className="relative overflow-hidden border border-[#d8e0da] bg-white shadow-xl shadow-indigo-950/10 dark:border-[#1e293b] dark:bg-[#0f172a]">
              <div className="flex h-8 items-center justify-between border-b border-[#e2e8f0] bg-[#f8fafc] px-3 font-mono text-[9px] text-[#64748b] dark:border-[#1e293b] dark:bg-[#0f172a] dark:text-[#a7b5ca]">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2 w-2 rounded-full bg-[#d7ac91]" />
                  <span className="h-2 w-2 rounded-full bg-[#e2c99f]" />
                  <span className="h-2 w-2 rounded-full bg-[#c7d2fe]" />
                </div>
                <span>micropasts-dicom-viewer / mpr-3d</span>
                <span>↗</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('#/viewer')}
                className="group relative block w-full text-left"
                aria-label="Open interactive full-screen DICOM viewer"
              >
                <img
                  src={viewerScreenshot}
                  alt="MicroPasts DICOM Viewer displaying Axial, Sagittal, Coronal MPR slices and 3D Ceramic volume rendering of a Roman amphora CT scan"
                  className="block w-full h-auto"
                />
              </button>
            </div>

            <figcaption className="relative mt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#4b5282] dark:text-[#a7b5ca]">
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#818cf8]" aria-hidden="true" />
                Multi-planar reconstruction &amp; real-time 3D volume rendering
              </span>
              <button
                type="button"
                onClick={() => onNavigate('#/viewer')}
                className="inline-flex items-center gap-1 text-[#4338ca] hover:text-[#94621e] dark:text-[#a5b4fc] dark:hover:text-[#f0c77e]"
              >
                Try live viewer
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Open Archaeological CT Dataset */}
      <section className="border-b border-[#e0e7ff] bg-[#eef2ff] py-12 dark:border-[#1e293b] dark:bg-[#11172e]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#4338ca] dark:text-[#a5b4fc]">
                <span className="h-px w-6 bg-[#4338ca] dark:bg-[#a5b4fc]" aria-hidden="true" />
                <Database className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Try With Real Museum CT Data</span>
              </div>
              <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#0f172a] dark:text-[#f1f5f9]">
                MAET Egyptology Collection CT Scan Dataset
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-[#cbd5e1]">
                Download open-access archaeological DICOM CT scans from Zenodo and drag-and-drop the{' '}
                <code className="font-mono text-[#94621e] dark:text-[#f0c77e]">.dcm</code> folder or{' '}
                <code className="font-mono text-[#94621e] dark:text-[#f0c77e]">.zip</code> archive directly into the viewer—all
                processing stays 100% local in your browser.
              </p>

              <blockquote className="mt-4 border-l-2 border-[#c1995d] bg-white/80 px-4 py-3 text-xs leading-relaxed text-[#475569] dark:bg-[#0f172a]/80 dark:text-[#cbd5e1]">
                <span className="font-semibold text-[#0f172a] dark:text-[#f1f5f9]">Citation: </span>
                Chasan, R., &amp; Cesarani, F. (2026).{' '}
                <em>MAET Egyptology collection CT scan dataset</em> [Dataset]. Zenodo.{' '}
                <a
                  href="https://doi.org/10.5281/zenodo.18934236"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[#4338ca] underline decoration-[#4338ca]/40 underline-offset-2 hover:text-[#94621e] dark:text-[#a5b4fc] dark:hover:text-[#f0c77e]"
                >
                  https://doi.org/10.5281/zenodo.18934236
                </a>
              </blockquote>
            </div>

            <div className="shrink-0 md:pt-6">
              <a
                href="https://zenodo.org/records/18934236"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-[3px] bg-[#4338ca] px-5 py-3 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#312e81]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download CT Dataset (Zenodo)</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="flex items-center gap-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#4338ca] dark:text-[#a5b4fc]">
            <span className="h-px w-6 bg-[#4338ca] dark:bg-[#a5b4fc]" aria-hidden="true" />
            <span>Capabilities</span>
            <span className="text-[#64748b] dark:text-[#a7b5ca]">/ 01</span>
          </div>
          <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#0f172a] dark:text-[#f1f5f9] sm:text-3xl">
            Built for heritage <span className="text-[#4338ca] dark:text-[#a5b4fc]">researchers</span>
            <span className="text-[#c1995d]">.</span>
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="border border-[#e2e8f0] bg-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-[#1e293b] dark:bg-[#0f172a]"
              >
                <div className="mb-3 inline-flex rounded bg-[#eef2ff] p-2 dark:bg-[#1e293b]">
                  <Icon className={`h-5 w-5 ${f.color}`} aria-hidden="true" />
                </div>
                <h3 className="font-display text-sm font-bold text-[#0f172a] dark:text-[#f1f5f9]">
                  {f.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-[#cbd5e1]">
                  {f.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Portal Cards */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              route: '#/viewer',
              num: '01',
              title: 'Full-Screen Viewer',
              desc: 'Dedicated full-viewport workspace for inspecting local DICOM folders, ZIPs, or the procedural Roman amphora CT scan.',
              cta: 'Open Viewer',
            },
            {
              route: '#/example',
              num: '02',
              title: 'Example Configuration',
              desc: 'Interactive playground with live attribute toggles, DOM event stream, API reference tables, and copyable snippets.',
              cta: 'Explore Playground',
            },
            {
              route: '#/docs',
              num: '03',
              title: 'Full Documentation',
              desc: 'Complete guide generated directly from README.md covering installation, VTK.js architecture, API, and presets.',
              cta: 'Read Docs',
            },
          ].map((card) => (
            <button
              key={card.route}
              type="button"
              onClick={() => onNavigate(card.route)}
              className="group flex flex-col justify-between border border-[#e2e8f0] bg-white p-6 text-left transition-all hover:-translate-y-0.5 hover:border-[#4338ca]/50 hover:shadow-md dark:border-[#1e293b] dark:bg-[#0f172a] dark:hover:border-[#a5b4fc]/40"
            >
              <div>
                <span className="font-mono text-[10px] font-semibold text-[#94621e] dark:text-[#f0c77e]">
                  {card.num} / 03
                </span>
                <h3 className="mt-2 font-display text-base font-bold text-[#0f172a] group-hover:text-[#4338ca] dark:text-[#f1f5f9] dark:group-hover:text-[#a5b4fc]">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-[#cbd5e1]">
                  {card.desc}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-[#4338ca] group-hover:text-[#94621e] dark:text-[#a5b4fc] dark:group-hover:text-[#f0c77e]">
                {card.cta}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
