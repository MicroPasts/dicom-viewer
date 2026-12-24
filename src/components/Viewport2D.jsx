import React, { useEffect, useRef, useState, useCallback } from 'react';
import vtkGenericRenderWindow from '@kitware/vtk.js/Rendering/Misc/GenericRenderWindow';
import vtkImageMapper from '@kitware/vtk.js/Rendering/Core/ImageMapper';
import vtkImageResliceMapper from '@kitware/vtk.js/Rendering/Core/ImageResliceMapper';
import vtkImageSlice from '@kitware/vtk.js/Rendering/Core/ImageSlice';
import vtkInteractorStyleImage from '@kitware/vtk.js/Interaction/Style/InteractorStyleImage';
import vtkColorTransferFunction from '@kitware/vtk.js/Rendering/Core/ColorTransferFunction';
import vtkCoordinate from '@kitware/vtk.js/Rendering/Core/Coordinate';
import vtkPlane from '@kitware/vtk.js/Common/DataModel/Plane';
import { SlicingMode } from '@kitware/vtk.js/Rendering/Core/ImageMapper/Constants';

const PLANE_CONFIG = {
  axial: {
    label: 'AXIAL',
    badgeColor: 'text-amber-400',
    mode: SlicingMode.K,
    axisIndex: 2,
    direction: [0, 0, -1],
    viewUp: [0, -1, 0],
  },
  sagittal: {
    label: 'SAGITTAL',
    badgeColor: 'text-sky-400',
    mode: SlicingMode.I,
    axisIndex: 0,
    direction: [1, 0, 0],
    viewUp: [0, 0, 1],
  },
  coronal: {
    label: 'CORONAL',
    badgeColor: 'text-emerald-400',
    mode: SlicingMode.J,
    axisIndex: 1,
    direction: [0, -1, 0],
    viewUp: [0, 0, 1],
  },
};

export function Viewport2D({
  plane = 'axial',
  volume,
  vtkImageData,
  crosshair,
  onCrosshairChange,
  ww,
  wl,
  inverted,
  rotation = 0,
  resetSignal = 0,
  activeTool = 'pan',
  onAdjustWindowLevel,
  annotations = [],
  onAddAnnotation,
  showCrosshairs = true,
  mprOrientation = null,
}) {
  const containerRef = useRef(null);
  const vtkRef = useRef(null);
  const [overlayTick, setOverlayTick] = useState(0);
  const [draftPoints, setDraftPoints] = useState([]);
  const [probeReadout, setProbeReadout] = useState(null);
  const dragStateRef = useRef(null);

  const cfg = PLANE_CONFIG[plane] || PLANE_CONFIG.axial;
  const maxSlice = Math.max(0, (volume?.dimensions?.[cfg.axisIndex] ?? 1) - 1);
  const currentSlice = Math.min(maxSlice, Math.max(0, crosshair?.[cfg.axisIndex] ?? 0));

  const getActiveVectors = useCallback(() => {
    if (!mprOrientation) {
      return { direction: cfg.direction, viewUp: cfg.viewUp };
    }
    if (plane === 'axial') {
      return { direction: mprOrientation.forward, viewUp: mprOrientation.up };
    }
    if (plane === 'sagittal') {
      return { direction: mprOrientation.right, viewUp: mprOrientation.up };
    }
    return { direction: mprOrientation.up, viewUp: mprOrientation.forward };
  }, [mprOrientation, cfg, plane]);

  const setupCamera = useCallback(
    (renderer, imageData) => {
      if (!renderer || !imageData) return;
      const camera = renderer.getActiveCamera();
      const bounds = imageData.getBounds();
      const center = [
        (bounds[0] + bounds[1]) / 2,
        (bounds[2] + bounds[3]) / 2,
        (bounds[4] + bounds[5]) / 2,
      ];
      const maxDim = Math.max(
        bounds[1] - bounds[0],
        bounds[3] - bounds[2],
        bounds[5] - bounds[4],
        10
      );

      const { direction, viewUp } = getActiveVectors();
      camera.setParallelProjection(true);
      camera.setFocalPoint(...center);
      camera.setPosition(
        center[0] - direction[0] * maxDim * 2,
        center[1] - direction[1] * maxDim * 2,
        center[2] - direction[2] * maxDim * 2
      );
      camera.setViewUp(...viewUp);
      renderer.resetCamera(bounds);
      camera.zoom(0.96);
    },
    [getActiveVectors]
  );

  // Initialize VTK GenericRenderWindow once per viewport mount
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const grw = vtkGenericRenderWindow.newInstance({
      background: [0.03, 0.05, 0.09],
    });
    grw.setContainer(container);
    grw.resize();

    const renderer = grw.getRenderer();
    const renderWindow = grw.getRenderWindow();
    const interactor = grw.getInteractor();

    const style = vtkInteractorStyleImage.newInstance();
    style.setInteractionMode('IMAGE2D');
    interactor.setInteractorStyle(style);

    const mapper = vtkImageMapper.newInstance();
    mapper.setSlicingMode(cfg.mode);

    const reslicePlane = vtkPlane.newInstance();
    const resliceMapper = vtkImageResliceMapper.newInstance();
    resliceMapper.setSlicePlane(reslicePlane);

    const sliceActor = vtkImageSlice.newInstance();
    sliceActor.setMapper(mapper);
    renderer.addViewProp(sliceActor);

    const cameraSub = renderer.getActiveCamera().onModified(() => {
      setOverlayTick((t) => t + 1);
    });

    const ro = new ResizeObserver(() => {
      grw.resize();
      if (vtkRef.current?.mapper?.getInputData()) {
        setupCamera(renderer, vtkRef.current.mapper.getInputData());
      }
      renderWindow.render();
      setOverlayTick((t) => t + 1);
    });
    ro.observe(container);

    vtkRef.current = {
      grw,
      renderer,
      renderWindow,
      mapper,
      resliceMapper,
      reslicePlane,
      sliceActor,
      style,
    };

    return () => {
      ro.disconnect();
      cameraSub.unsubscribe();
      grw.delete();
      vtkRef.current = null;
    };
  }, [cfg.mode]);

  // Bind vtkImageData when volume changes
  useEffect(() => {
    const ctx = vtkRef.current;
    if (!ctx || !vtkImageData) return;

    ctx.mapper.setInputData(vtkImageData);
    ctx.mapper.setSlicingMode(cfg.mode);
    ctx.resliceMapper.setInputData(vtkImageData);
    setupCamera(ctx.renderer, vtkImageData);
    ctx.renderWindow.render();
    setOverlayTick((t) => t + 1);
  }, [vtkImageData, cfg.mode, setupCamera]);

  // Update slice index or oblique reslice plane from 3D rotation
  useEffect(() => {
    const ctx = vtkRef.current;
    if (!ctx || !vtkImageData || !volume) return;

    if (mprOrientation) {
      const origin = volume.origin || [0, 0, 0];
      const spacing = volume.spacing || [1, 1, 1];
      const worldCross = [
        origin[0] + (crosshair?.[0] ?? 0) * spacing[0],
        origin[1] + (crosshair?.[1] ?? 0) * spacing[1],
        origin[2] + (crosshair?.[2] ?? 0) * spacing[2],
      ];
      const { direction } = getActiveVectors();
      ctx.reslicePlane.setOrigin(...worldCross);
      ctx.reslicePlane.setNormal(...direction);
      if (ctx.sliceActor.getMapper() !== ctx.resliceMapper) {
        ctx.sliceActor.setMapper(ctx.resliceMapper);
      }
      setupCamera(ctx.renderer, vtkImageData);
    } else {
      if (ctx.sliceActor.getMapper() !== ctx.mapper) {
        ctx.sliceActor.setMapper(ctx.mapper);
        setupCamera(ctx.renderer, vtkImageData);
      }
      ctx.mapper.setSlice(currentSlice);
    }

    ctx.renderWindow.render();
    setOverlayTick((t) => t + 1);
  }, [currentSlice, vtkImageData, volume, crosshair, mprOrientation, getActiveVectors, setupCamera]);

  // Update Window / Level & Invert
  useEffect(() => {
    const ctx = vtkRef.current;
    if (!ctx) return;
    const prop = ctx.sliceActor.getProperty();
    prop.setColorWindow(Math.max(1, ww));
    prop.setColorLevel(wl);

    if (inverted) {
      const ctf = vtkColorTransferFunction.newInstance();
      const low = wl - ww / 2;
      const high = wl + ww / 2;
      ctf.addRGBPoint(low, 1, 1, 1);
      ctf.addRGBPoint(high, 0, 0, 0);
      prop.setRGBTransferFunction(0, ctf);
    } else {
      prop.setRGBTransferFunction(0, null);
    }

    ctx.renderWindow.render();
  }, [ww, wl, inverted]);

  // Reset camera on resetSignal
  useEffect(() => {
    if (resetSignal === 0) return;
    const ctx = vtkRef.current;
    if (!ctx || !vtkImageData) return;
    setupCamera(ctx.renderer, vtkImageData);
    ctx.renderWindow.render();
    setOverlayTick((t) => t + 1);
  }, [resetSignal, vtkImageData, setupCamera]);

  // Apply 90° camera roll on rotation change
  const prevRotationRef = useRef(rotation);
  useEffect(() => {
    const ctx = vtkRef.current;
    if (!ctx) return;
    const delta = rotation - prevRotationRef.current;
    prevRotationRef.current = rotation;
    if (delta !== 0) {
      ctx.renderer.getActiveCamera().roll(delta);
      ctx.renderWindow.render();
      setOverlayTick((t) => t + 1);
    }
  }, [rotation]);

  // Coordinate helpers: CSS pixels <-> 3D World (mm)
  const clientToWorld = useCallback((clientX, clientY) => {
    const ctx = vtkRef.current;
    const container = containerRef.current;
    if (!ctx || !container) return null;

    const rect = container.getBoundingClientRect();
    const openGL = ctx.grw.getApiSpecificRenderWindow();
    const [glW, glH] = openGL.getSize();
    const scaleX = glW / Math.max(1, rect.width);
    const scaleY = glH / Math.max(1, rect.height);

    const displayX = (clientX - rect.left) * scaleX;
    const displayY = (rect.height - (clientY - rect.top)) * scaleY;

    const coord = vtkCoordinate.newInstance();
    coord.setCoordinateSystemToDisplay();
    coord.setValue(displayX, displayY, 0);
    const world = coord.getComputedWorldValue(ctx.renderer);
    return world;
  }, []);

  const worldToCss = useCallback((worldPt) => {
    const ctx = vtkRef.current;
    const container = containerRef.current;
    if (!ctx || !container || !worldPt) return null;

    const rect = container.getBoundingClientRect();
    const openGL = ctx.grw.getApiSpecificRenderWindow();
    const [glW, glH] = openGL.getSize();
    if (!glW || !glH || !rect.width || !rect.height) return null;

    const coord = vtkCoordinate.newInstance();
    coord.setCoordinateSystemToWorld();
    coord.setValue(worldPt[0], worldPt[1], worldPt[2]);
    const disp = coord.getComputedDisplayValue(ctx.renderer);

    const x = (disp[0] / glW) * rect.width;
    const y = rect.height - (disp[1] / glH) * rect.height;
    return [x, y];
  }, []);

  const worldToVoxel = useCallback(
    (worldPt) => {
      if (!volume || !worldPt) return null;
      const origin = volume.origin || [0, 0, 0];
      const spacing = volume.spacing || [1, 1, 1];
      const dims = volume.dimensions;
      const ix = Math.round((worldPt[0] - origin[0]) / spacing[0]);
      const iy = Math.round((worldPt[1] - origin[1]) / spacing[1]);
      const iz = Math.round((worldPt[2] - origin[2]) / spacing[2]);

      const clamped = [
        Math.min(dims[0] - 1, Math.max(0, ix)),
        Math.min(dims[1] - 1, Math.max(0, iy)),
        Math.min(dims[2] - 1, Math.max(0, iz)),
      ];
      clamped[cfg.axisIndex] = currentSlice;
      return clamped;
    },
    [volume, cfg.axisIndex, currentSlice]
  );

  const sampleHU = useCallback(
    (voxel) => {
      if (!volume || !voxel) return null;
      const [cols, rows] = volume.dimensions;
      const idx = voxel[2] * cols * rows + voxel[1] * cols + voxel[0];
      return volume.data[idx];
    },
    [volume]
  );

  // Wheel slice scrubbing
  const handleWheel = useCallback(
    (e) => {
      e.preventDefault();
      if (!volume) return;
      const delta = e.deltaY > 0 ? 1 : -1;
      const next = Math.min(maxSlice, Math.max(0, currentSlice + delta));
      if (next !== currentSlice) {
        const updated = [...crosshair];
        updated[cfg.axisIndex] = next;
        onCrosshairChange?.(updated);
      }
    },
    [volume, maxSlice, currentSlice, crosshair, cfg.axisIndex, onCrosshairChange]
  );

  // Pointer interaction for non-pan tools (crosshairs, wl, length, angle, probe)
  const needsOverlayCapture = activeTool !== 'pan';

  const handlePointerDown = (e) => {
    if (!needsOverlayCapture || !volume) return;
    e.stopPropagation();

    if (activeTool === 'wl') {
      dragStateRef.current = { type: 'wl', x: e.clientX, y: e.clientY };
      return;
    }

    const world = clientToWorld(e.clientX, e.clientY);
    if (!world) return;
    const voxel = worldToVoxel(world);

    if (activeTool === 'crosshairs') {
      dragStateRef.current = { type: 'crosshairs' };
      onCrosshairChange?.(voxel);
      return;
    }

    if (activeTool === 'probe') {
      const hu = sampleHU(voxel);
      setProbeReadout({ voxel, hu });
      return;
    }

    // Snap world point onto current slice plane
    const origin = volume.origin || [0, 0, 0];
    const spacing = volume.spacing || [1, 1, 1];
    const snapped = [...world];
    snapped[cfg.axisIndex] = origin[cfg.axisIndex] + currentSlice * spacing[cfg.axisIndex];

    if (activeTool === 'length') {
      if (draftPoints.length === 0) {
        setDraftPoints([snapped]);
      } else {
        onAddAnnotation?.({
          id: `${Date.now()}-${Math.random()}`,
          type: 'length',
          plane,
          slice: currentSlice,
          points: [draftPoints[0], snapped],
        });
        setDraftPoints([]);
      }
    } else if (activeTool === 'angle') {
      const next = [...draftPoints, snapped];
      if (next.length < 3) {
        setDraftPoints(next);
      } else {
        onAddAnnotation?.({
          id: `${Date.now()}-${Math.random()}`,
          type: 'angle',
          plane,
          slice: currentSlice,
          points: next,
        });
        setDraftPoints([]);
      }
    }
  };

  const handlePointerMove = (e) => {
    if (!volume) return;

    if (activeTool === 'probe') {
      const world = clientToWorld(e.clientX, e.clientY);
      const voxel = worldToVoxel(world);
      const hu = sampleHU(voxel);
      if (voxel && hu !== null) setProbeReadout({ voxel, hu });
    }

    if (!dragStateRef.current) return;
    if (dragStateRef.current.type === 'wl') {
      const dx = e.clientX - dragStateRef.current.x;
      const dy = e.clientY - dragStateRef.current.y;
      dragStateRef.current.x = e.clientX;
      dragStateRef.current.y = e.clientY;
      onAdjustWindowLevel?.(dx * 4, -dy * 4);
    } else if (dragStateRef.current.type === 'crosshairs') {
      const world = clientToWorld(e.clientX, e.clientY);
      const voxel = worldToVoxel(world);
      if (voxel) onCrosshairChange?.(voxel);
    }
  };

  const handlePointerUp = () => {
    dragStateRef.current = null;
  };

  // Compute crosshair screen position
  let crosshairCss = null;
  if (showCrosshairs && volume && crosshair) {
    const origin = volume.origin || [0, 0, 0];
    const spacing = volume.spacing || [1, 1, 1];
    const worldCross = [
      origin[0] + crosshair[0] * spacing[0],
      origin[1] + crosshair[1] * spacing[1],
      origin[2] + crosshair[2] * spacing[2],
    ];
    crosshairCss = worldToCss(worldCross);
  }

  // Visible annotations on this plane & slice
  const visibleAnnotations = annotations.filter(
    (a) => a.plane === plane && a.slice === currentSlice
  );

  // Trigger re-projection on overlayTick
  void overlayTick;

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-slate-950 select-none">
      {/* VTK WebGL Canvas Container */}
      <div
        ref={containerRef}
        onWheel={handleWheel}
        className="relative flex-1 w-full h-full overflow-hidden"
      />

      {/* Interactive SVG Overlay for Crosshairs & Measurements */}
      <svg
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`absolute inset-0 h-full w-full ${
          needsOverlayCapture ? 'pointer-events-auto cursor-crosshair' : 'pointer-events-none'
        }`}
      >
        {/* Crosshair lines */}
        {crosshairCss && (
          <g opacity="0.65">
            <line
              x1={0}
              y1={crosshairCss[1]}
              x2="100%"
              y2={crosshairCss[1]}
              stroke="#f59e0b"
              strokeWidth="1"
              strokeDasharray="4 3"
            />
            <line
              x1={crosshairCss[0]}
              y1={0}
              x2={crosshairCss[0]}
              y2="100%"
              stroke="#f59e0b"
              strokeWidth="1"
              strokeDasharray="4 3"
            />
          </g>
        )}

        {/* Saved Annotations */}
        {visibleAnnotations.map((ann) => {
          const pts = ann.points.map(worldToCss).filter(Boolean);
          if (ann.type === 'length' && pts.length === 2) {
            const [p1, p2] = ann.points;
            const distMm = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
            const midX = (pts[0][0] + pts[1][0]) / 2;
            const midY = (pts[0][1] + pts[1][1]) / 2;
            return (
              <g key={ann.id}>
                <line
                  x1={pts[0][0]}
                  y1={pts[0][1]}
                  x2={pts[1][0]}
                  y2={pts[1][1]}
                  stroke="#38bdf8"
                  strokeWidth="2"
                />
                <circle cx={pts[0][0]} cy={pts[0][1]} r="3.5" fill="#38bdf8" />
                <circle cx={pts[1][0]} cy={pts[1][1]} r="3.5" fill="#38bdf8" />
                <rect
                  x={midX - 28}
                  y={midY - 22}
                  width="56"
                  height="16"
                  rx="4"
                  fill="rgba(15,23,42,0.85)"
                />
                <text
                  x={midX}
                  y={midY - 10}
                  textAnchor="middle"
                  fill="#e0f2fe"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {distMm.toFixed(1)} mm
                </text>
              </g>
            );
          }
          if (ann.type === 'angle' && pts.length === 3) {
            const [a, b, c] = ann.points;
            const v1 = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
            const v2 = [c[0] - b[0], c[1] - b[1], c[2] - b[2]];
            const mag =
              Math.hypot(...v1) * Math.hypot(...v2) || 1;
            const dot = v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2];
            const deg = (Math.acos(Math.min(1, Math.max(-1, dot / mag))) * 180) / Math.PI;
            return (
              <g key={ann.id}>
                <polyline
                  points={pts.map((p) => `${p[0]},${p[1]}`).join(' ')}
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="2"
                />
                {pts.map((p, i) => (
                  <circle key={i} cx={p[0]} cy={p[1]} r="3.5" fill="#34d399" />
                ))}
                <rect
                  x={pts[1][0] + 6}
                  y={pts[1][1] - 18}
                  width="46"
                  height="16"
                  rx="4"
                  fill="rgba(15,23,42,0.85)"
                />
                <text
                  x={pts[1][0] + 29}
                  y={pts[1][1] - 6}
                  textAnchor="middle"
                  fill="#d1fae5"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {deg.toFixed(1)}°
                </text>
              </g>
            );
          }
          return null;
        })}

        {/* Draft points */}
        {draftPoints.map((wp, idx) => {
          const p = worldToCss(wp);
          return p ? <circle key={idx} cx={p[0]} cy={p[1]} r="4" fill="#fbbf24" /> : null;
        })}
      </svg>

      {/* Top-left Plane Badge */}
      <div className="pointer-events-none absolute left-2.5 top-2 flex items-center gap-2">
        <span
          className={`rounded bg-slate-900/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider ${cfg.badgeColor} border border-slate-700/60`}
        >
          {cfg.label}
        </span>
        <span className="rounded bg-slate-900/75 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
          {currentSlice + 1} / {maxSlice + 1}
        </span>
      </div>

      {/* ROI Probe Readout */}
      {activeTool === 'probe' && probeReadout && (
        <div className="pointer-events-none absolute right-2.5 top-2 rounded bg-slate-900/85 px-2 py-1 font-mono text-[10px] text-amber-300 border border-slate-700/60">
          ({probeReadout.voxel.join(', ')}) · {Math.round(probeReadout.hu)} HU
        </div>
      )}

      {/* Bottom Slice Scrubber */}
      {maxSlice > 0 && (
        <div className="flex items-center gap-2 border-t border-slate-800/80 bg-slate-900/90 px-2.5 py-1">
          <input
            type="range"
            min={0}
            max={maxSlice}
            value={currentSlice}
            aria-label={`${cfg.label} slice`}
            onChange={(e) => {
              const next = Number(e.target.value);
              const updated = [...crosshair];
              updated[cfg.axisIndex] = next;
              onCrosshairChange?.(updated);
            }}
            className="h-1 flex-1 cursor-pointer accent-indigo-400"
          />
        </div>
      )}
    </div>
  );
}
