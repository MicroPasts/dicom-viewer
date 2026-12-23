import React from 'react';
import { ARCHAEOLOGICAL_PRESETS } from '@micropasts/dicom-viewer';

export function ApiReference() {
  return (
    <section id="api" className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-100">API Reference</h2>
        <p className="mt-1 text-sm text-slate-400">
          Attributes, reactive properties, custom DOM events, presets, and keyboard shortcuts for{' '}
          <code className="font-mono text-amber-400">&lt;micropasts-dicom-viewer&gt;</code>.
        </p>
      </div>

      {/* Attributes & Properties */}
      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60">
        <div className="border-b border-slate-800 px-4 py-3 text-sm font-semibold text-slate-200">
          HTML Attributes &amp; Reactive Properties
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-900 text-slate-400">
              <tr>
                <th className="px-4 py-2.5 font-medium">Attribute</th>
                <th className="px-4 py-2.5 font-medium">JS Property</th>
                <th className="px-4 py-2.5 font-medium">Type / Values</th>
                <th className="px-4 py-2.5 font-medium">Default</th>
                <th className="px-4 py-2.5 font-medium">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-300">
              <tr>
                <td className="px-4 py-2.5 font-mono text-amber-400">src</td>
                <td className="px-4 py-2.5 font-mono">src</td>
                <td className="px-4 py-2.5 font-mono">string</td>
                <td className="px-4 py-2.5 font-mono text-slate-500">""</td>
                <td className="px-4 py-2.5">
                  Single <code className="font-mono">.dcm</code> URL, <code className="font-mono">.json</code> slice
                  manifest, <code className="font-mono">.zip</code> series archive, or{' '}
                  <code className="font-mono">synthetic://amphora</code>.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-amber-400">theme</td>
                <td className="px-4 py-2.5 font-mono">theme</td>
                <td className="px-4 py-2.5 font-mono">"light" | "dark" | "auto"</td>
                <td className="px-4 py-2.5 font-mono">"dark"</td>
                <td className="px-4 py-2.5">Controls slate palette inside the Shadow DOM root.</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-amber-400">layout</td>
                <td className="px-4 py-2.5 font-mono">layout</td>
                <td className="px-4 py-2.5 font-mono">"single" | "mpr" | "mpr-3d"</td>
                <td className="px-4 py-2.5 font-mono">"mpr"</td>
                <td className="px-4 py-2.5">
                  Single axial slice, 3-plane linked MPR, or MPR + 3D volume render.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-amber-400">preset</td>
                <td className="px-4 py-2.5 font-mono">preset</td>
                <td className="px-4 py-2.5 font-mono">
                  "bone" | "ceramic" | "metal" | "soft-tissue" | "geological" | "full"
                </td>
                <td className="px-4 py-2.5 font-mono">"bone"</td>
                <td className="px-4 py-2.5">Archaeological material Window/Level &amp; 3D transfer preset.</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-amber-400">show-metadata</td>
                <td className="px-4 py-2.5 font-mono">showMetadata</td>
                <td className="px-4 py-2.5 font-mono">"true" | "false"</td>
                <td className="px-4 py-2.5 font-mono">"false"</td>
                <td className="px-4 py-2.5">Opens or collapses the DICOM tags &amp; heritage paradata drawer.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Events & Keyboard Shortcuts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60">
          <div className="border-b border-slate-800 px-4 py-3 text-sm font-semibold text-slate-200">
            Custom DOM Events (bubbles: true, composed: true)
          </div>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-900 text-slate-400">
              <tr>
                <th className="px-4 py-2 font-medium">Event</th>
                <th className="px-4 py-2 font-medium">event.detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-300">
              <tr>
                <td className="px-4 py-2.5 font-mono text-sky-400">dicom-loaded</td>
                <td className="px-4 py-2.5 font-mono text-[11px]">
                  {'{ dimensions, spacing, slicesCount, isSynthetic, metadata }'}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-sky-400">slice-change</td>
                <td className="px-4 py-2.5 font-mono text-[11px]">
                  {'{ axial, sagittal, coronal, dimensions }'}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-sky-400">preset-change</td>
                <td className="px-4 py-2.5 font-mono text-[11px]">{'{ preset, label, ww, wl }'}</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-sky-400">dicom-error</td>
                <td className="px-4 py-2.5 font-mono text-[11px]">{'{ message }'}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60">
          <div className="border-b border-slate-800 px-4 py-3 text-sm font-semibold text-slate-200">
            Keyboard Shortcuts
          </div>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-900 text-slate-400">
              <tr>
                <th className="px-4 py-2 font-medium">Key</th>
                <th className="px-4 py-2 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-300">
              <tr>
                <td className="px-4 py-2.5 font-mono text-emerald-400">ArrowUp / K</td>
                <td className="px-4 py-2.5">Step forward through axial slices</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-emerald-400">ArrowDown / J</td>
                <td className="px-4 py-2.5">Step backward through axial slices</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-emerald-400">1 – 6</td>
                <td className="px-4 py-2.5">Switch archaeological material preset</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-emerald-400">R</td>
                <td className="px-4 py-2.5">Reset camera, crosshairs &amp; window/level</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-emerald-400">M</td>
                <td className="px-4 py-2.5">Toggle DICOM metadata &amp; paradata drawer</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Material Presets */}
      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60">
        <div className="border-b border-slate-800 px-4 py-3 text-sm font-semibold text-slate-200">
          Archaeological &amp; Museum Window/Level Presets
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-900 text-slate-400">
              <tr>
                <th className="px-4 py-2 font-medium">ID</th>
                <th className="px-4 py-2 font-medium">Key</th>
                <th className="px-4 py-2 font-medium">Label</th>
                <th className="px-4 py-2 font-medium">WW / WL (HU)</th>
                <th className="px-4 py-2 font-medium">Application</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-300">
              {ARCHAEOLOGICAL_PRESETS.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-2.5 font-mono text-amber-400">{p.id}</td>
                  <td className="px-4 py-2.5 font-mono">{p.key}</td>
                  <td className="px-4 py-2.5 font-medium">{p.label}</td>
                  <td className="px-4 py-2.5 font-mono">
                    {p.ww !== null ? `${p.ww} / ${p.wl}` : 'Auto min–max'}
                  </td>
                  <td className="px-4 py-2.5 text-slate-400">{p.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
