import React, { useState, useRef, useEffect } from 'react';
import {
  FolderOpen,
  Box,
  Columns3,
  Square,
  Move,
  Contrast,
  Crosshair,
  Ruler,
  TriangleRight,
  Pipette,
  RotateCw,
  RotateCcw,
  Contrast as InvertIcon,
  PanelRight,
  Sparkles,
  Trash2,
  Download,
  ChevronDown,
} from 'lucide-react';
import { ARCHAEOLOGICAL_PRESETS } from '../utils/presets';
import { ThemeToggle } from './ThemeToggle';

const TOOLS = [
  { id: 'pan', label: 'Pan / Zoom', icon: Move },
  { id: 'wl', label: 'Window / Level', icon: Contrast },
  { id: 'crosshairs', label: 'Crosshairs', icon: Crosshair },
  { id: 'length', label: 'Measure Length (mm)', icon: Ruler },
  { id: 'angle', label: 'Measure Angle (°)', icon: TriangleRight },
  { id: 'probe', label: 'ROI Intensity (HU)', icon: Pipette },
];

const LAYOUTS = [
  { id: 'single', label: 'Single Plane', icon: Square },
  { id: 'mpr', label: 'MPR (3-Plane)', icon: Columns3 },
  { id: 'mpr-3d', label: 'MPR + 3D Volume', icon: Box },
];

const SINGLE_PLANES = [
  { id: 'axial', label: 'Axial', activeClass: 'bg-white text-amber-600 shadow-sm dark:bg-slate-800 dark:text-amber-400' },
  { id: 'sagittal', label: 'Sagittal', activeClass: 'bg-white text-sky-600 shadow-sm dark:bg-slate-800 dark:text-sky-400' },
  { id: 'coronal', label: 'Coronal', activeClass: 'bg-white text-emerald-600 shadow-sm dark:bg-slate-800 dark:text-emerald-400' },
];

export function Toolbar({
  hasVolume,
  layout,
  onLayoutChange,
  singlePlane = 'axial',
  onSinglePlaneChange,
  activeTool,
  onToolChange,
  activePreset,
  onPresetChange,
  ww,
  wl,
  inverted,
  onToggleInvert,
  onRotate,
  onReset,
  onClearAnnotations,
  hasAnnotations,
  showMetadata,
  onToggleMetadata,
  theme,
  onThemeChange,
  onOpenFiles,
  onLoadSample,
  onExportMesh,
  volumeRange,
  defaultIsoValue,
  onExportAnnotations,
}) {
  const [exportOpen, setExportOpen] = useState(false);
  const [isoValue, setIsoValue] = useState(defaultIsoValue ?? 300);
  const exportRef = useRef(null);

  useEffect(() => {
    if (Number.isFinite(defaultIsoValue)) {
      setIsoValue(defaultIsoValue);
    }
  }, [defaultIsoValue]);

  useEffect(() => {
    if (!exportOpen) return;
    const close = (e) => {
      const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
      if (
        exportRef.current &&
        !path.includes(exportRef.current) &&
        !exportRef.current.contains(e.target)
      ) {
        setExportOpen(false);
      }
    };
    window.addEventListener('pointerdown', close);
    return () => window.removeEventListener('pointerdown', close);
  }, [exportOpen]);
  return (
    <header
      role="toolbar"
      aria-label="DICOM Viewer Controls"
      className="relative z-40 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/95 px-3 py-2 text-slate-800 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 dark:text-slate-100"
    >
      {/* Left: Brand + File Actions + Layout */}
      <div className="flex flex-wrap items-center gap-1.5">
        <div className="mr-1 flex items-center gap-1.5 pr-2 border-r border-slate-200 dark:border-slate-800">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#4338ca] text-white dark:bg-indigo-500/20 dark:text-indigo-300 font-bold text-xs">
            μP
          </span>
          <span className="hidden sm:inline text-xs font-semibold tracking-tight text-slate-700 dark:text-slate-200">
            DICOM
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenFiles}
          title="Open local DICOM files or ZIP"
          aria-label="Open local DICOM files or ZIP"
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <FolderOpen className="h-3.5 w-3.5 text-[#4338ca] dark:text-indigo-400" aria-hidden="true" />
          <span>Open</span>
        </button>

        {!hasVolume && (
          <button
            type="button"
            onClick={onLoadSample}
            title="Load procedural Roman Amphora CT sample"
            aria-label="Load sample CT scan"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#4338ca] px-2.5 py-1 text-xs font-medium text-white shadow-sm hover:bg-[#312e81] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sample CT</span>
          </button>
        )}

        {/* Layout Switcher */}
        <div
          role="group"
          aria-label="Viewport Layout"
          className="ml-1 inline-flex items-center rounded-md border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-800 dark:bg-slate-950/60"
        >
          {LAYOUTS.map((item) => {
            const Icon = item.icon;
            const active = layout === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onLayoutChange(item.id)}
                title={item.label}
                aria-label={item.label}
                aria-pressed={active}
                className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  active
                    ? 'bg-white text-[#4338ca] shadow-sm dark:bg-slate-800 dark:text-indigo-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden md:inline">{item.id === 'mpr-3d' ? '3D' : item.id.toUpperCase()}</span>
              </button>
            );
          })}
        </div>

        {/* Single-Plane Selector (Axial / Sagittal / Coronal) */}
        {layout === 'single' && (
          <div
            role="group"
            aria-label="Single View Plane"
            className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-800 dark:bg-slate-950/60"
          >
            {SINGLE_PLANES.map((p) => {
              const active = singlePlane === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSinglePlaneChange?.(p.id)}
                  title={`View ${p.label} plane`}
                  aria-label={`${p.label} view`}
                  aria-pressed={active}
                  className={`rounded px-2 py-1 text-[11px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                    active
                      ? p.activeClass
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Center: Interaction Tools + Presets */}
      {hasVolume && (
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Tools */}
          <div
            role="group"
            aria-label="Interaction Tools"
            className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-800 dark:bg-slate-950/60"
          >
            {TOOLS.map((tool) => {
              const Icon = tool.icon;
              const active = activeTool === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => onToolChange(tool.id)}
                  title={tool.label}
                  aria-label={tool.label}
                  aria-pressed={active}
                  className={`rounded p-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    active
                      ? 'bg-white text-[#4338ca] shadow-sm dark:bg-slate-800 dark:text-indigo-300'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              );
            })}
            {hasAnnotations && (
              <>
                <button
                  type="button"
                  onClick={onExportAnnotations}
                  title="Export measurements as JSON"
                  aria-label="Export measurements as JSON"
                  className="ml-0.5 rounded p-1.5 text-sky-500 hover:bg-sky-500/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onClearAnnotations}
                  title="Clear measurements"
                  aria-label="Clear measurements"
                  className="rounded p-1.5 text-rose-500 hover:bg-rose-500/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          {/* Material Presets */}
          <div
            role="group"
            aria-label="Material Window/Level Presets"
            className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-800 dark:bg-slate-950/60"
          >
            {ARCHAEOLOGICAL_PRESETS.map((preset) => {
              const active = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onPresetChange(preset.id)}
                  title={`${preset.label} (Key ${preset.key}) — ${preset.description}`}
                  aria-label={`Preset: ${preset.label}`}
                  aria-pressed={active}
                  className={`rounded px-2 py-1 text-[11px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    active
                      ? 'bg-[#4338ca] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {preset.shortLabel}
                </button>
              );
            })}
          </div>

          <span className="hidden xl:inline-block rounded bg-slate-200/70 px-2 py-1 font-mono text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            WW {Math.round(ww)} / WL {Math.round(wl)}
          </span>
        </div>
      )}

      {/* Right: View Actions + Metadata + Theme */}
      <div className="flex items-center gap-1">
        {hasVolume && (
          <>
            <button
              type="button"
              onClick={onToggleInvert}
              title="Invert grayscale"
              aria-label="Invert grayscale"
              aria-pressed={inverted}
              className={`rounded-md p-1.5 text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                inverted
                  ? 'bg-indigo-500/15 text-[#4338ca] dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <InvertIcon className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onRotate}
              title="Rotate 90°"
              aria-label="Rotate 90 degrees"
              className="rounded-md p-1.5 text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onReset}
              title="Reset view & window/level (R)"
              aria-label="Reset view and window level"
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden lg:inline">Reset</span>
            </button>

            <button
              type="button"
              onClick={onToggleMetadata}
              title="Toggle Metadata & Paradata (M)"
              aria-label="Toggle metadata panel"
              aria-expanded={showMetadata}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                showMetadata
                  ? 'bg-[#eef2ff] text-[#4338ca] dark:bg-slate-800 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <PanelRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden lg:inline">Tags</span>
            </button>

            {/* Export 3D Mesh Dropdown */}
            <div ref={exportRef} className="relative">
              <button
                type="button"
                onClick={() => setExportOpen((o) => !o)}
                title="Download 3D surface mesh (GLB / STL / OBJ)"
                aria-label="Export 3D mesh"
                aria-expanded={exportOpen}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                <Download className="h-3.5 w-3.5 text-[#4338ca] dark:text-indigo-400" aria-hidden="true" />
                <span className="hidden lg:inline">Export 3D</span>
                <ChevronDown className="h-3 w-3 opacity-70" aria-hidden="true" />
              </button>

              {exportOpen && (
                <div
                  role="menu"
                  aria-label="3D Export Formats"
                  className="absolute right-0 z-40 mt-1.5 w-60 rounded-lg border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900"
                >
                  <div className="mb-2 border-b border-slate-200 pb-2 dark:border-slate-800">
                    <div className="flex items-center justify-between text-[11px] font-medium text-slate-700 dark:text-slate-300">
                      <span>Isosurface Threshold</span>
                      <span className="font-mono text-[#94621e] dark:text-[#f0c77e]">
                        {Math.round(isoValue)} HU
                      </span>
                    </div>
                    <input
                      type="range"
                      min={Math.round(volumeRange?.min ?? -1000)}
                      max={Math.round(volumeRange?.max ?? 3500)}
                      value={Math.round(isoValue)}
                      aria-label="3D Export Isosurface HU Threshold"
                      onChange={(e) => setIsoValue(Number(e.target.value))}
                      className="mt-1.5 h-1.5 w-full cursor-pointer accent-indigo-500"
                    />
                  </div>

                  {[
                    { id: 'glb', label: 'Download .GLB', desc: 'Binary glTF 2.0 (Web / 3D)' },
                    { id: 'stl', label: 'Download .STL', desc: 'Binary STL (3D Print / CAD)' },
                    { id: 'obj', label: 'Download .OBJ', desc: 'Wavefront OBJ (MeshLab)' },
                  ].map((fmt) => (
                    <button
                      key={fmt.id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setExportOpen(false);
                        onExportMesh?.(fmt.id, isoValue);
                      }}
                      className="flex w-full flex-col rounded-md px-2.5 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                    >
                      <span className="text-xs font-medium text-slate-800 dark:text-slate-100">
                        {fmt.label}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">
                        {fmt.desc}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        <ThemeToggle theme={theme} onChange={onThemeChange} />
      </div>
    </header>
  );
}
