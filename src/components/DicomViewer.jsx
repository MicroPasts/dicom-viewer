import React, { useState, useEffect, useMemo, useRef, useCallback, Suspense } from 'react';
import { UploadCloud, Sparkles, AlertCircle, Loader2, FolderOpen } from 'lucide-react';
import { useDicomLoader } from '../hooks/useDicomLoader';
import { useWindowLevel } from '../hooks/useWindowLevel';
import { createVtkImageData } from '../utils/vtkVolumeHelper';
import { ARCHAEOLOGICAL_PRESETS, getDefaultIsoValue } from '../utils/presets';
import { Toolbar } from './Toolbar';
import { Viewport2D } from './Viewport2D';
import { MetadataPanel } from './MetadataPanel';

const Viewport3D = React.lazy(() =>
  import('./Viewport3D').then((m) => ({ default: m.Viewport3D }))
);

async function collectFilesFromEntry(entry) {
  if (entry.isFile) {
    return new Promise((resolve) => entry.file((f) => resolve([f]), () => resolve([])));
  }
  if (entry.isDirectory) {
    const reader = entry.createReader();
    const all = [];
    const readBatch = () =>
      new Promise((resolve) => {
        reader.readEntries(async (entries) => {
          if (!entries.length) {
            resolve();
          } else {
            for (const child of entries) {
              const nested = await collectFilesFromEntry(child);
              all.push(...nested);
            }
            await readBatch();
            resolve();
          }
        }, () => resolve());
      });
    await readBatch();
    return all;
  }
  return [];
}

export function DicomViewer({
  src = '',
  theme: initialTheme = 'dark',
  layout: initialLayout = 'mpr',
  preset: initialPreset = 'bone',
  showMetadata: initialShowMetadata = false,
  className = '',
  onDicomLoaded,
  onSliceChange,
  onPresetChange,
  onDicomError,
}) {
  const [theme, setTheme] = useState(initialTheme);
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : true
  );
  const [layout, setLayout] = useState(initialLayout);
  const [singlePlane, setSinglePlane] = useState('axial');
  const [showMetadata, setShowMetadata] = useState(Boolean(initialShowMetadata));
  const [activeTool, setActiveTool] = useState('pan');
  const [rotation, setRotation] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);
  const [annotations, setAnnotations] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [exportError, setExportError] = useState(null);
  const [syncMpr, setSyncMpr] = useState(false);
  const [mprOrientation, setMprOrientation] = useState(null);

  const fileInputRef = useRef(null);
  const rootRef = useRef(null);

  // Sync external prop changes
  useEffect(() => setTheme(initialTheme), [initialTheme]);
  useEffect(() => setLayout(initialLayout), [initialLayout]);
  useEffect(() => setShowMetadata(Boolean(initialShowMetadata)), [initialShowMetadata]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const isDark = theme === 'dark' || (theme === 'auto' && systemDark);

  const {
    volume,
    loading,
    progress,
    error,
    sourceLabel,
    loadFiles,
    loadSynthetic,
  } = useDicomLoader({
    src,
    onLoaded: (vol) => {
      onDicomLoaded?.({
        dimensions: vol.dimensions,
        spacing: vol.spacing,
        slicesCount: vol.slicesCount,
        isSynthetic: Boolean(vol.isSynthetic),
        metadata: vol.metadata,
      });
    },
    onError: (err) => {
      onDicomError?.({ message: err?.message || String(err) });
    },
  });

  const {
    ww,
    wl,
    activePreset,
    inverted,
    applyPreset,
    adjustWindowLevel,
    toggleInvert,
    resetWindowLevel,
  } = useWindowLevel({
    initialPreset,
    volume,
    onPresetChange,
  });

  const vtkImageData = useMemo(() => createVtkImageData(volume), [volume]);

  const [crosshair, setCrosshair] = useState([0, 0, 0]);

  useEffect(() => {
    if (!volume) return;
    const [cx, cy, cz] = volume.dimensions.map((d) => Math.floor(d / 2));
    setCrosshair([cx, cy, cz]);
    setAnnotations([]);
    setRotation(0);
  }, [volume]);

  const handleCrosshairChange = useCallback(
    (next) => {
      setCrosshair(next);
      onSliceChange?.({
        axial: next[2],
        sagittal: next[0],
        coronal: next[1],
        dimensions: volume?.dimensions,
      });
    },
    [onSliceChange, volume]
  );

  const handleReset = useCallback(() => {
    resetWindowLevel();
    setRotation(0);
    setSyncMpr(false);
    setMprOrientation(null);
    setResetSignal((s) => s + 1);
    if (volume) {
      const center = volume.dimensions.map((d) => Math.floor(d / 2));
      handleCrosshairChange(center);
    }
  }, [resetWindowLevel, volume, handleCrosshairChange]);

  const handleExportMesh = useCallback(
    async (format, isoValue) => {
      if (!volume) return;
      setExportError(null);
      try {
        const { downloadVolumeMesh } = await import('../utils/meshExporter');
        downloadVolumeMesh(volume, { format, preset: activePreset, isoValue });
      } catch (err) {
        setExportError(err?.message || `Failed to export ${format.toUpperCase()} mesh.`);
      }
    },
    [volume, activePreset]
  );

  const handleExportAnnotations = useCallback(() => {
    if (!annotations.length) return;
    const payload = {
      schema: '@micropasts/dicom-viewer/annotations/v1',
      exportedAt: new Date().toISOString(),
      dimensions: volume?.dimensions,
      spacing: volume?.spacing,
      annotations,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dicom-annotations.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [annotations, volume]);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

      const key = e.key.toLowerCase();
      if (key === 'r') {
        e.preventDefault();
        handleReset();
      } else if (key === 'm') {
        e.preventDefault();
        setShowMetadata((s) => !s);
      } else if (['1', '2', '3', '4', '5', '6'].includes(key)) {
        const presetObj = ARCHAEOLOGICAL_PRESETS.find((p) => p.key === key);
        if (presetObj) {
          e.preventDefault();
          applyPreset(presetObj.id);
        }
      } else if (volume && (e.key === 'ArrowUp' || key === 'k')) {
        e.preventDefault();
        const axis =
          layout === 'single'
            ? singlePlane === 'sagittal'
              ? 0
              : singlePlane === 'coronal'
                ? 1
                : 2
            : 2;
        const maxIdx = volume.dimensions[axis] - 1;
        const next = [...crosshair];
        next[axis] = Math.min(maxIdx, crosshair[axis] + 1);
        handleCrosshairChange(next);
      } else if (volume && (e.key === 'ArrowDown' || key === 'j')) {
        e.preventDefault();
        const axis =
          layout === 'single'
            ? singlePlane === 'sagittal'
              ? 0
              : singlePlane === 'coronal'
                ? 1
                : 2
            : 2;
        const next = [...crosshair];
        next[axis] = Math.max(0, crosshair[axis] - 1);
        handleCrosshairChange(next);
      }
    },
    [handleReset, applyPreset, volume, crosshair, handleCrosshairChange, layout, singlePlane]
  );

  // Drag and drop handlers (supports files, folders, and ZIPs)
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const items = e.dataTransfer?.items;
    if (items && items.length > 0 && typeof items[0].webkitGetAsEntry === 'function') {
      const collected = [];
      for (let i = 0; i < items.length; i++) {
        const entry = items[i].webkitGetAsEntry();
        if (entry) {
          const files = await collectFilesFromEntry(entry);
          collected.push(...files);
        }
      }
      if (collected.length > 0) {
        loadFiles(collected);
        return;
      }
    }

    if (e.dataTransfer?.files?.length) {
      loadFiles(e.dataTransfer.files);
    }
  };

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      aria-label="MicroPasts Archaeological DICOM Viewer"
      className={`${
        isDark
          ? 'dark border-slate-800 bg-slate-950 text-slate-100'
          : 'border-slate-200 bg-slate-50 text-slate-900'
      } relative flex w-full min-h-[420px] md:h-full flex-col overflow-hidden rounded-xl border shadow-sm outline-none ${className}`}
    >
      {/* Hidden local file picker */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".dcm,.dicom,.zip,application/dicom,application/zip"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) {
            loadFiles(e.target.files);
            e.target.value = '';
          }
        }}
      />

      {/* Top Toolbar */}
      <Toolbar
        hasVolume={Boolean(volume)}
        layout={layout}
        onLayoutChange={setLayout}
        singlePlane={singlePlane}
        onSinglePlaneChange={setSinglePlane}
        activeTool={activeTool}
        onToolChange={setActiveTool}
        activePreset={activePreset}
        onPresetChange={(id) => applyPreset(id)}
        ww={ww}
        wl={wl}
        inverted={inverted}
        onToggleInvert={toggleInvert}
        onRotate={() => setRotation((r) => (r + 90) % 360)}
        onReset={handleReset}
        hasAnnotations={annotations.length > 0}
        onClearAnnotations={() => setAnnotations([])}
        showMetadata={showMetadata}
        onToggleMetadata={() => setShowMetadata((s) => !s)}
        theme={theme}
        onThemeChange={setTheme}
        onOpenFiles={() => fileInputRef.current?.click()}
        onLoadSample={() => loadSynthetic('amphora')}
        onExportMesh={handleExportMesh}
        volumeRange={volume ? { min: volume.min, max: volume.max } : undefined}
        defaultIsoValue={getDefaultIsoValue(activePreset, volume)}
        onExportAnnotations={handleExportAnnotations}
      />

      {/* Error Banner */}
      {(error || exportError) && (
        <div
          role="alert"
          className="flex items-center gap-2 border-b border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="flex-1">{error || exportError}</span>
        </div>
      )}

      {/* Main Content Area */}
      <div className="relative flex flex-1 flex-col md:flex-row md:min-h-0 md:overflow-hidden">
        {/* Viewports */}
        <div className="relative flex-1 min-w-0 md:min-h-0 md:overflow-hidden">
          {!volume && !loading && (
            <div className="flex h-full min-h-[360px] w-full flex-col items-center justify-center p-6 text-center bg-slate-50 dark:bg-slate-950">
              <div className="max-w-md rounded-2xl border border-dashed border-slate-300 bg-white/80 p-8 shadow-sm dark:border-slate-700 dark:bg-slate-900/70">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#eef2ff] text-[#4338ca] dark:bg-indigo-500/15 dark:text-indigo-300">
                  <UploadCloud className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Drop Archaeological DICOM Series
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Drag and drop local <code className="font-mono text-[#94621e] dark:text-[#f0c77e]">.dcm</code>{' '}
                  slices, a scan folder, or a <code className="font-mono text-[#94621e] dark:text-[#f0c77e]">.zip</code>{' '}
                  archive. Processed 100% client-side with zero server upload.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Choose Files
                  </button>
                  <button
                    type="button"
                    onClick={() => loadSynthetic('amphora')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#4338ca] px-3.5 py-2 text-xs font-medium text-white shadow-sm hover:bg-[#312e81] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Load Sample Amphora CT
                  </button>
                </div>
              </div>
            </div>
          )}

          {volume && layout === 'single' && (
            <div className="h-[420px] sm:h-[500px] md:h-full w-full min-w-0 min-h-0 overflow-hidden">
              <Viewport2D
                key={singlePlane}
                plane={singlePlane}
                volume={volume}
                vtkImageData={vtkImageData}
                crosshair={crosshair}
                onCrosshairChange={handleCrosshairChange}
                ww={ww}
                wl={wl}
                inverted={inverted}
                rotation={rotation}
                resetSignal={resetSignal}
                activeTool={activeTool}
                onAdjustWindowLevel={adjustWindowLevel}
                annotations={annotations}
                onAddAnnotation={(a) => setAnnotations((prev) => [...prev, a])}
                showCrosshairs={activeTool === 'crosshairs'}
              />
            </div>
          )}

          {volume && layout === 'mpr' && (
            <div className="dicom-scroll h-full w-full overflow-y-auto bg-slate-950 md:overflow-hidden">
              <div className="grid min-h-full w-full min-w-0 grid-cols-1 gap-px bg-slate-800 md:h-full md:min-h-0 md:grid-cols-2">
                <div className="h-[260px] sm:h-[300px] min-w-0 overflow-hidden md:h-full md:min-h-0">
                  <Viewport2D
                    plane="axial"
                    volume={volume}
                    vtkImageData={vtkImageData}
                    crosshair={crosshair}
                    onCrosshairChange={handleCrosshairChange}
                    ww={ww}
                    wl={wl}
                    inverted={inverted}
                    rotation={rotation}
                    resetSignal={resetSignal}
                    activeTool={activeTool}
                    onAdjustWindowLevel={adjustWindowLevel}
                    annotations={annotations}
                    onAddAnnotation={(a) => setAnnotations((prev) => [...prev, a])}
                    showCrosshairs={true}
                  />
                </div>
                <div className="grid min-w-0 grid-cols-1 gap-px bg-slate-800 md:h-full md:min-h-0 md:grid-rows-2">
                  <div className="h-[260px] sm:h-[300px] min-w-0 overflow-hidden md:h-full md:min-h-0">
                    <Viewport2D
                      plane="sagittal"
                      volume={volume}
                      vtkImageData={vtkImageData}
                      crosshair={crosshair}
                      onCrosshairChange={handleCrosshairChange}
                      ww={ww}
                      wl={wl}
                      inverted={inverted}
                      rotation={rotation}
                      resetSignal={resetSignal}
                      activeTool={activeTool}
                      onAdjustWindowLevel={adjustWindowLevel}
                      annotations={annotations}
                      onAddAnnotation={(a) => setAnnotations((prev) => [...prev, a])}
                      showCrosshairs={true}
                    />
                  </div>
                  <div className="h-[260px] sm:h-[300px] min-w-0 overflow-hidden md:h-full md:min-h-0">
                    <Viewport2D
                      plane="coronal"
                      volume={volume}
                      vtkImageData={vtkImageData}
                      crosshair={crosshair}
                      onCrosshairChange={handleCrosshairChange}
                      ww={ww}
                      wl={wl}
                      inverted={inverted}
                      rotation={rotation}
                      resetSignal={resetSignal}
                      activeTool={activeTool}
                      onAdjustWindowLevel={adjustWindowLevel}
                      annotations={annotations}
                      onAddAnnotation={(a) => setAnnotations((prev) => [...prev, a])}
                      showCrosshairs={true}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {volume && layout === 'mpr-3d' && (
            <div className="dicom-scroll h-full w-full overflow-y-auto bg-slate-950 md:overflow-hidden">
              <div className="grid min-h-full w-full min-w-0 grid-cols-1 gap-px bg-slate-800 md:h-full md:min-h-0 md:grid-cols-2 md:grid-rows-2">
                <div className="h-[260px] sm:h-[300px] min-w-0 overflow-hidden md:h-full md:min-h-0">
                  <Viewport2D
                    plane="axial"
                    volume={volume}
                    vtkImageData={vtkImageData}
                    crosshair={crosshair}
                    onCrosshairChange={handleCrosshairChange}
                    ww={ww}
                    wl={wl}
                    inverted={inverted}
                    rotation={rotation}
                    resetSignal={resetSignal}
                    activeTool={activeTool}
                    onAdjustWindowLevel={adjustWindowLevel}
                    annotations={annotations}
                    onAddAnnotation={(a) => setAnnotations((prev) => [...prev, a])}
                    showCrosshairs={true}
                    mprOrientation={syncMpr ? mprOrientation : null}
                  />
                </div>
                <div className="h-[260px] sm:h-[300px] min-w-0 overflow-hidden md:h-full md:min-h-0">
                  <Suspense
                    fallback={
                      <div className="flex h-full w-full items-center justify-center bg-slate-950 text-xs text-slate-400">
                        Loading 3D Volume Renderer...
                      </div>
                    }
                  >
                    <Viewport3D
                      volume={volume}
                      vtkImageData={vtkImageData}
                      activePreset={activePreset}
                      resetSignal={resetSignal}
                      syncMpr={syncMpr}
                      onSyncMprChange={(enabled) => {
                        setSyncMpr(enabled);
                        if (!enabled) setMprOrientation(null);
                      }}
                      onOrientationChange={setMprOrientation}
                    />
                  </Suspense>
                </div>
                <div className="h-[260px] sm:h-[300px] min-w-0 overflow-hidden md:h-full md:min-h-0">
                  <Viewport2D
                    plane="sagittal"
                    volume={volume}
                    vtkImageData={vtkImageData}
                    crosshair={crosshair}
                    onCrosshairChange={handleCrosshairChange}
                    ww={ww}
                    wl={wl}
                    inverted={inverted}
                    rotation={rotation}
                    resetSignal={resetSignal}
                    activeTool={activeTool}
                    onAdjustWindowLevel={adjustWindowLevel}
                    annotations={annotations}
                    onAddAnnotation={(a) => setAnnotations((prev) => [...prev, a])}
                    showCrosshairs={true}
                    mprOrientation={syncMpr ? mprOrientation : null}
                  />
                </div>
                <div className="h-[260px] sm:h-[300px] min-w-0 overflow-hidden md:h-full md:min-h-0">
                  <Viewport2D
                    plane="coronal"
                    volume={volume}
                    vtkImageData={vtkImageData}
                    crosshair={crosshair}
                    onCrosshairChange={handleCrosshairChange}
                    ww={ww}
                    wl={wl}
                    inverted={inverted}
                    rotation={rotation}
                    resetSignal={resetSignal}
                    activeTool={activeTool}
                    onAdjustWindowLevel={adjustWindowLevel}
                    annotations={annotations}
                    onAddAnnotation={(a) => setAnnotations((prev) => [...prev, a])}
                    showCrosshairs={true}
                    mprOrientation={syncMpr ? mprOrientation : null}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Loading Overlay */}
          {loading && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/75 backdrop-blur-sm text-slate-100">
              <Loader2 className="h-7 w-7 animate-spin text-indigo-400" aria-hidden="true" />
              <p className="mt-3 text-xs font-medium">{progress.stage || 'Loading DICOM...'}</p>
              {progress.total > 1 && (
                <div className="mt-2 h-1.5 w-48 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full bg-indigo-500 transition-all duration-150"
                    style={{
                      width: `${Math.min(100, Math.round((progress.loaded / progress.total) * 100))}%`,
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {/* Drag & Drop Overlay */}
          {isDragging && (
            <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center border-2 border-dashed border-indigo-400 bg-slate-950/80 backdrop-blur-sm text-indigo-300">
              <UploadCloud className="h-10 w-10" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold">Drop DICOM files, folder, or ZIP</p>
            </div>
          )}
        </div>

        {/* Collapsible Metadata & Paradata Drawer */}
        {volume && showMetadata && (
          <MetadataPanel volume={volume} onClose={() => setShowMetadata(false)} />
        )}
      </div>

      {/* Status Footer */}
      {volume && (
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-3 py-1 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          <span className="truncate font-medium text-slate-700 dark:text-slate-300">
            {sourceLabel || 'Loaded Volume'}
          </span>
          <div className="flex items-center gap-3 font-mono text-[10px]">
            <span>
              {volume.dimensions.join('×')} px
            </span>
            <span>
              {volume.spacing.map((s) => s.toFixed(2)).join('×')} mm
            </span>
            <span className="hidden sm:inline">
              Keys: ↑↓/JK slice · 1–6 presets · R reset · M tags
            </span>
          </div>
        </footer>
      )}
    </div>
  );
}
