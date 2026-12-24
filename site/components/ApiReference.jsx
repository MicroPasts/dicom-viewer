import React from 'react';
import { ARCHAEOLOGICAL_PRESETS } from '@micropasts/dicom-viewer';

export function ApiReference() {
  return (
    <section id="api" className="space-y-8">
      <div>
        <div className="flex items-center gap-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#4338ca] dark:text-[#a5b4fc]">
          <span className="h-px w-6 bg-[#4338ca] dark:bg-[#a5b4fc]" aria-hidden="true" />
          <span>Reference</span>
        </div>
        <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0f172a] dark:text-[#f1f5f9]">
          API Reference
        </h2>
        <p className="mt-1 text-sm text-[#475569] dark:text-[#cbd5e1]">
          Attributes, reactive properties, custom DOM events, presets, and keyboard shortcuts for{' '}
          <code className="font-mono text-[#94621e] dark:text-[#f0c77e]">&lt;micropasts-dicom-viewer&gt;</code>.
        </p>
      </div>

      {/* Attributes & Properties */}
      <div className="overflow-hidden border border-[#e2e8f0] bg-white dark:border-[#1e293b] dark:bg-[#0f172a]">
        <div className="border-b border-[#e2e8f0] px-4 py-3 text-sm font-semibold text-[#0f172a] dark:border-[#1e293b] dark:text-[#f1f5f9]">
          HTML Attributes &amp; Reactive Properties
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#e2e8f0] bg-[#f8fafc] text-[#64748b] dark:border-[#1e293b] dark:bg-[#020617]/60 dark:text-[#a7b5ca]">
              <tr>
                <th className="px-4 py-2.5 font-medium">Attribute</th>
                <th className="px-4 py-2.5 font-medium">JS Property</th>
                <th className="px-4 py-2.5 font-medium">Type / Values</th>
                <th className="px-4 py-2.5 font-medium">Default</th>
                <th className="px-4 py-2.5 font-medium">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0] text-[#475569] dark:divide-[#1e293b] dark:text-[#cbd5e1]">
              <tr>
                <td className="px-4 py-2.5 font-mono text-[#94621e] dark:text-[#f0c77e]">src</td>
                <td className="px-4 py-2.5 font-mono">src</td>
                <td className="px-4 py-2.5 font-mono">string</td>
                <td className="px-4 py-2.5 font-mono text-[#64748b] dark:text-[#a7b5ca]">""</td>
                <td className="px-4 py-2.5">
                  Single <code className="font-mono">.dcm</code> URL, <code className="font-mono">.json</code> slice
                  manifest, <code className="font-mono">.zip</code> series archive, or{' '}
                  <code className="font-mono">synthetic://amphora</code>.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-[#94621e] dark:text-[#f0c77e]">theme</td>
                <td className="px-4 py-2.5 font-mono">theme</td>
                <td className="px-4 py-2.5 font-mono">"light" | "dark" | "auto"</td>
                <td className="px-4 py-2.5 font-mono">"dark"</td>
                <td className="px-4 py-2.5">Controls slate palette inside the Shadow DOM root.</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-[#94621e] dark:text-[#f0c77e]">layout</td>
                <td className="px-4 py-2.5 font-mono">layout</td>
                <td className="px-4 py-2.5 font-mono">"single" | "mpr" | "mpr-3d"</td>
                <td className="px-4 py-2.5 font-mono">"mpr"</td>
                <td className="px-4 py-2.5">
                  Single plane (Axial/Sagittal/Coronal), 3-plane linked MPR, or MPR + 3D volume render.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-[#94621e] dark:text-[#f0c77e]">preset</td>
                <td className="px-4 py-2.5 font-mono">preset</td>
                <td className="px-4 py-2.5 font-mono">
                  "bone" | "ceramic" | "metal" | "soft-tissue" | "geological" | "full"
                </td>
                <td className="px-4 py-2.5 font-mono">"bone"</td>
                <td className="px-4 py-2.5">Archaeological material Window/Level &amp; 3D transfer preset.</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-[#94621e] dark:text-[#f0c77e]">show-metadata</td>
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
        <div className="overflow-hidden border border-[#e2e8f0] bg-white dark:border-[#1e293b] dark:bg-[#0f172a]">
          <div className="border-b border-[#e2e8f0] px-4 py-3 text-sm font-semibold text-[#0f172a] dark:border-[#1e293b] dark:text-[#f1f5f9]">
            Custom DOM Events (bubbles: true, composed: true)
          </div>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#e2e8f0] bg-[#f8fafc] text-[#64748b] dark:border-[#1e293b] dark:bg-[#020617]/60 dark:text-[#a7b5ca]">
              <tr>
                <th className="px-4 py-2 font-medium">Event</th>
                <th className="px-4 py-2 font-medium">event.detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0] text-[#475569] dark:divide-[#1e293b] dark:text-[#cbd5e1]">
              <tr>
                <td className="px-4 py-2.5 font-mono text-[#4338ca] dark:text-[#a5b4fc]">dicom-loaded</td>
                <td className="px-4 py-2.5 font-mono text-[11px]">
                  {'{ dimensions, spacing, slicesCount, isSynthetic, metadata }'}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-[#4338ca] dark:text-[#a5b4fc]">slice-change</td>
                <td className="px-4 py-2.5 font-mono text-[11px]">
                  {'{ axial, sagittal, coronal, dimensions }'}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-[#4338ca] dark:text-[#a5b4fc]">preset-change</td>
                <td className="px-4 py-2.5 font-mono text-[11px]">{'{ preset, label, ww, wl }'}</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-[#4338ca] dark:text-[#a5b4fc]">dicom-error</td>
                <td className="px-4 py-2.5 font-mono text-[11px]">{'{ message }'}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="overflow-hidden border border-[#e2e8f0] bg-white dark:border-[#1e293b] dark:bg-[#0f172a]">
          <div className="border-b border-[#e2e8f0] px-4 py-3 text-sm font-semibold text-[#0f172a] dark:border-[#1e293b] dark:text-[#f1f5f9]">
            Keyboard Shortcuts
          </div>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#e2e8f0] bg-[#f8fafc] text-[#64748b] dark:border-[#1e293b] dark:bg-[#020617]/60 dark:text-[#a7b5ca]">
              <tr>
                <th className="px-4 py-2 font-medium">Key</th>
                <th className="px-4 py-2 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0] text-[#475569] dark:divide-[#1e293b] dark:text-[#cbd5e1]">
              <tr>
                <td className="px-4 py-2.5 font-mono text-[#4338ca] dark:text-[#a5b4fc]">ArrowUp / K</td>
                <td className="px-4 py-2.5">Step forward through active plane slices</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-[#4338ca] dark:text-[#a5b4fc]">ArrowDown / J</td>
                <td className="px-4 py-2.5">Step backward through active plane slices</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-[#4338ca] dark:text-[#a5b4fc]">1 – 6</td>
                <td className="px-4 py-2.5">Switch archaeological material preset</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-[#4338ca] dark:text-[#a5b4fc]">R</td>
                <td className="px-4 py-2.5">Reset camera, crosshairs &amp; window/level</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-[#4338ca] dark:text-[#a5b4fc]">M</td>
                <td className="px-4 py-2.5">Toggle DICOM metadata &amp; paradata drawer</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Material Presets */}
      <div className="overflow-hidden border border-[#e2e8f0] bg-white dark:border-[#1e293b] dark:bg-[#0f172a]">
        <div className="border-b border-[#e2e8f0] px-4 py-3 text-sm font-semibold text-[#0f172a] dark:border-[#1e293b] dark:text-[#f1f5f9]">
          Archaeological &amp; Museum Window/Level Presets
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#e2e8f0] bg-[#f8fafc] text-[#64748b] dark:border-[#1e293b] dark:bg-[#020617]/60 dark:text-[#a7b5ca]">
              <tr>
                <th className="px-4 py-2 font-medium">ID</th>
                <th className="px-4 py-2 font-medium">Key</th>
                <th className="px-4 py-2 font-medium">Label</th>
                <th className="px-4 py-2 font-medium">WW / WL (HU)</th>
                <th className="px-4 py-2 font-medium">Application</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0] text-[#475569] dark:divide-[#1e293b] dark:text-[#cbd5e1]">
              {ARCHAEOLOGICAL_PRESETS.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-2.5 font-mono text-[#94621e] dark:text-[#f0c77e]">{p.id}</td>
                  <td className="px-4 py-2.5 font-mono">{p.key}</td>
                  <td className="px-4 py-2.5 font-medium text-[#0f172a] dark:text-[#f1f5f9]">{p.label}</td>
                  <td className="px-4 py-2.5 font-mono">
                    {p.ww !== null ? `${p.ww} / ${p.wl}` : 'Auto min–max'}
                  </td>
                  <td className="px-4 py-2.5 text-[#64748b] dark:text-[#a7b5ca]">{p.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
