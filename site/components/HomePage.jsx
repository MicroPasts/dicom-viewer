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
} from 'lucide-react';

const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Zero-Backend & Shadow DOM',
    description:
      'Open Shadow DOM with adoptedStyleSheets CSS isolation. Local .dcm files, folders, and .zip archives stay 100% in-browser.',
    color: 'text-emerald-400',
  },
  {
    icon: Layers,
    title: 'Linked 2D MPR & Crosshairs',
    description:
      'Synchronized Axial, Sagittal, and Coronal slice viewports powered by VTK.js with wheel scrubbing, invert, rotate, and window/level.',
    color: 'text-amber-400',
  },
  {
    icon: Box,
    title: 'Archaeological Material Presets',
    description:
      'Tuned 2D HU windowing & 3D volume transfer functions for Bone, Ceramic, Metal (beam-hardening), Organic/Mummy, and Geo Cores.',
    color: 'text-violet-400',
  },
  {
    icon: Download,
    title: '3D Mesh Export (GLB / STL / OBJ)',
    description:
      'Extract calibrated isosurface meshes in-browser via Marching Cubes and download directly for 3D printing or @micropasts/glb-model-viewer.',
    color: 'text-sky-400',
  },
  {
    icon: Ruler,
    title: 'Physical Measurements',
    description:
      'Calibrated length (mm), angle (°), and ROI Hounsfield Unit (HU) intensity probing derived from DICOM PixelSpacing and SliceThickness.',
    color: 'text-rose-400',
  },
  {
    icon: FileText,
    title: 'DICOM Tags & Heritage Paradata',
    description:
      'Collapsible metadata drawer grouping Study, Series, Acquisition, Pixel Geometry, Scanner tags, plus a dedicated Heritage Paradata tab.',
    color: 'text-teal-400',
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
    <div className="min-h-[calc(100vh-3rem)] bg-slate-950 text-slate-100">
      {/* Hero */}
      <section className="border-b border-slate-800/80 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
              <span>MicroPasts Digital Heritage Toolkit</span>
              <span>·</span>
              <span>MPL-2.0 Open Source</span>
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              Archaeological &amp; Museum DICOM CT Viewer
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300">
              A modular, zero-backend Web Component (<code className="font-mono text-amber-300">&lt;micropasts-dicom-viewer&gt;</code>)
              and React library for inspecting osteological remains, ceramic vessels, metal artifacts,
              mummified textiles, and geological cores directly in the browser.
            </p>

            {/* Primary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('#/viewer')}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-amber-500 transition-colors"
              >
                <Maximize2 className="h-4 w-4" />
                Launch Full-Screen Viewer
              </button>

              <button
                type="button"
                onClick={() => onNavigate('#/example')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors"
              >
                <Sliders className="h-4 w-4 text-amber-400" />
                Example Config &amp; API
              </button>

              <button
                type="button"
                onClick={() => onNavigate('#/docs')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors"
              >
                <BookOpen className="h-4 w-4 text-sky-400" />
                Documentation
              </button>
            </div>

            {/* Install snippet */}
            <div className="mt-6 inline-flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-900/90 px-3.5 py-2 font-mono text-xs text-amber-300">
              <Terminal className="h-3.5 w-3.5 text-slate-400" />
              <span>npm install @micropasts/dicom-viewer</span>
              <button
                type="button"
                onClick={copyInstall}
                aria-label="Copy install command"
                className="ml-1 rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-5 transition-colors hover:border-slate-700"
              >
                <div className="mb-3 inline-flex rounded-lg bg-slate-800/80 p-2">
                  <Icon className={`h-5 w-5 ${f.color}`} aria-hidden="true" />
                </div>
                <h2 className="text-sm font-semibold text-white">{f.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{f.description}</p>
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
              title: 'Full-Screen Viewer',
              desc: 'Dedicated full-viewport workspace for inspecting local DICOM folders, ZIPs, or the procedural Roman amphora CT scan.',
              cta: 'Open Viewer',
            },
            {
              route: '#/example',
              title: 'Example Configuration',
              desc: 'Interactive playground with live attribute toggles, DOM event stream, API reference tables, and copyable snippets.',
              cta: 'Explore Playground',
            },
            {
              route: '#/docs',
              title: 'Full Documentation',
              desc: 'Complete guide generated directly from README.md covering installation, VTK.js architecture, API, and presets.',
              cta: 'Read Docs',
            },
          ].map((card) => (
            <button
              key={card.route}
              type="button"
              onClick={() => onNavigate(card.route)}
              className="group flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/40 p-5 text-left transition-all hover:border-amber-500/40 hover:bg-slate-900/80"
            >
              <div>
                <h3 className="text-base font-semibold text-white group-hover:text-amber-300">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{card.desc}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-amber-400">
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
