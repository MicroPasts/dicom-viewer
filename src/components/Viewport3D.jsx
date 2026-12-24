import React, { useEffect, useRef, useState } from 'react';
import vtkGenericRenderWindow from '@kitware/vtk.js/Rendering/Misc/GenericRenderWindow';
import vtkVolume from '@kitware/vtk.js/Rendering/Core/Volume';
import vtkVolumeMapper from '@kitware/vtk.js/Rendering/Core/VolumeMapper';
import vtkColorTransferFunction from '@kitware/vtk.js/Rendering/Core/ColorTransferFunction';
import vtkPiecewiseFunction from '@kitware/vtk.js/Common/DataModel/PiecewiseFunction';
import vtkPlane from '@kitware/vtk.js/Common/DataModel/Plane';
import { Scissors, Compass } from 'lucide-react';
import { resolvePreset } from '../utils/presets';

function normalizeVec(v) {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function crossVec(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

const CLIP_AXES = [
  { id: 'off', label: 'Off', normal: null, idx: -1 },
  { id: 'z', label: 'Axial (Z)', normal: [0, 0, -1], idx: 2 },
  { id: 'y', label: 'Coronal (Y)', normal: [0, -1, 0], idx: 1 },
  { id: 'x', label: 'Sagittal (X)', normal: [-1, 0, 0], idx: 0 },
];

export function Viewport3D({
  volume,
  vtkImageData,
  activePreset = 'bone',
  resetSignal = 0,
  syncMpr = false,
  onSyncMprChange,
  onOrientationChange,
}) {
  const containerRef = useRef(null);
  const vtkRef = useRef(null);
  const [clipAxis, setClipAxis] = useState('off');
  const [clipPos, setClipPos] = useState(50); // 0 - 100 %
  const syncMprRef = useRef(syncMpr);
  const onOrientationChangeRef = useRef(onOrientationChange);
  syncMprRef.current = syncMpr;
  onOrientationChangeRef.current = onOrientationChange;

  const emitCameraOrientation = (renderer) => {
    if (!renderer || !syncMprRef.current) return;
    const cam = renderer.getActiveCamera();
    const forward = normalizeVec(cam.getDirectionOfProjection());
    const rawUp = normalizeVec(cam.getViewUp());
    const right = normalizeVec(crossVec(forward, rawUp));
    const up = normalizeVec(crossVec(right, forward));
    onOrientationChangeRef.current?.({ right, up, forward });
  };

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

    const mapper = vtkVolumeMapper.newInstance();
    mapper.setSampleDistance(0.75);

    const clipPlane = vtkPlane.newInstance();

    const actor = vtkVolume.newInstance();
    actor.setMapper(mapper);

    const ctf = vtkColorTransferFunction.newInstance();
    const ofun = vtkPiecewiseFunction.newInstance();

    const prop = actor.getProperty();
    prop.setRGBTransferFunction(0, ctf);
    prop.setScalarOpacity(0, ofun);
    prop.setInterpolationTypeToLinear();
    prop.setShade(true);
    prop.setAmbient(0.25);
    prop.setDiffuse(0.75);
    prop.setSpecular(0.25);
    prop.setSpecularPower(12.0);

    renderer.addVolume(actor);

    const cameraSub = renderer.getActiveCamera().onModified(() => {
      emitCameraOrientation(renderer);
    });

    const ro = new ResizeObserver(() => {
      grw.resize();
    });
    ro.observe(container);

    vtkRef.current = { grw, renderer, renderWindow, mapper, actor, ctf, ofun, clipPlane };

    return () => {
      ro.disconnect();
      cameraSub.unsubscribe();
      grw.delete();
      vtkRef.current = null;
    };
  }, []);

  // Bind volume data
  useEffect(() => {
    const ctx = vtkRef.current;
    if (!ctx || !vtkImageData) return;

    ctx.mapper.setInputData(vtkImageData);
    ctx.renderer.resetCamera();
    ctx.renderer.getActiveCamera().elevation(20);
    ctx.renderer.getActiveCamera().azimuth(25);
    ctx.renderer.resetCameraClippingRange();
    ctx.renderWindow.render();
  }, [vtkImageData]);

  // Apply archaeological transfer function preset
  useEffect(() => {
    const ctx = vtkRef.current;
    if (!ctx) return;

    const preset = resolvePreset(activePreset);
    ctx.ctf.removeAllPoints();
    ctx.ofun.removeAllPoints();

    if (preset.id === 'full' && volume) {
      const min = volume.min ?? -1000;
      const max = volume.max ?? 3000;
      const span = Math.max(1, max - min);
      ctx.ctf.addRGBPoint(min, 0, 0, 0);
      ctx.ctf.addRGBPoint(min + span * 0.35, 0.45, 0.45, 0.5);
      ctx.ctf.addRGBPoint(min + span * 0.7, 0.85, 0.82, 0.76);
      ctx.ctf.addRGBPoint(max, 1, 1, 1);

      ctx.ofun.addPoint(min, 0.0);
      ctx.ofun.addPoint(min + span * 0.25, 0.02);
      ctx.ofun.addPoint(min + span * 0.6, 0.45);
      ctx.ofun.addPoint(max, 0.92);
    } else {
      for (const [hu, r, g, b] of preset.colorStops) {
        ctx.ctf.addRGBPoint(hu, r, g, b);
      }
      for (const [hu, opacity] of preset.opacityStops) {
        ctx.ofun.addPoint(hu, opacity);
      }
    }

    ctx.renderWindow.render();
  }, [activePreset, volume]);

  // Apply interactive 3D clipping plane
  useEffect(() => {
    const ctx = vtkRef.current;
    if (!ctx || !vtkImageData) return;

    ctx.mapper.removeAllClippingPlanes();
    const axisCfg = CLIP_AXES.find((a) => a.id === clipAxis);
    if (axisCfg && axisCfg.normal) {
      const bounds = vtkImageData.getBounds();
      const bMin = bounds[axisCfg.idx * 2];
      const bMax = bounds[axisCfg.idx * 2 + 1];
      const origin = [
        (bounds[0] + bounds[1]) / 2,
        (bounds[2] + bounds[3]) / 2,
        (bounds[4] + bounds[5]) / 2,
      ];
      origin[axisCfg.idx] = bMin + (bMax - bMin) * (clipPos / 100);
      ctx.clipPlane.setNormal(axisCfg.normal);
      ctx.clipPlane.setOrigin(origin);
      ctx.mapper.addClippingPlane(ctx.clipPlane);
    }

    ctx.renderWindow.render();
  }, [clipAxis, clipPos, vtkImageData]);

  // Emit orientation immediately when syncMpr is toggled on
  useEffect(() => {
    if (syncMpr && vtkRef.current?.renderer) {
      emitCameraOrientation(vtkRef.current.renderer);
    }
  }, [syncMpr]);

  // Reset camera & clipping
  useEffect(() => {
    if (resetSignal === 0) return;
    setClipAxis('off');
    setClipPos(50);
    const ctx = vtkRef.current;
    if (!ctx || !vtkImageData) return;
    ctx.renderer.resetCamera();
    ctx.renderer.getActiveCamera().elevation(20);
    ctx.renderer.getActiveCamera().azimuth(25);
    ctx.renderer.resetCameraClippingRange();
    ctx.renderWindow.render();
  }, [resetSignal, vtkImageData]);

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-slate-950 select-none">
      <div ref={containerRef} className="relative flex-1 w-full h-full overflow-hidden" />

      <div className="pointer-events-none absolute left-2.5 top-2 flex items-center gap-2">
        <span className="rounded border border-slate-700/60 bg-slate-900/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-violet-400">
          3D VOLUME
        </span>
        <span className="rounded bg-slate-900/75 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
          {resolvePreset(activePreset).shortLabel}
        </span>
      </div>

      {/* Interactive 3D Clipping Plane Bar */}
      <div className="flex items-center gap-2 border-t border-slate-800/80 bg-slate-900/90 px-2.5 py-1 text-[10px] text-slate-300">
        <Scissors className="h-3 w-3 shrink-0 text-violet-400" aria-hidden="true" />
        <select
          aria-label="3D Clipping Plane Axis"
          value={clipAxis}
          onChange={(e) => setClipAxis(e.target.value)}
          className="rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-200 focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-500"
        >
          {CLIP_AXES.map((a) => (
            <option key={a.id} value={a.id}>
              Clip: {a.label}
            </option>
          ))}
        </select>

        {clipAxis !== 'off' && (
          <>
            <input
              type="range"
              min={5}
              max={95}
              value={clipPos}
              aria-label="3D Clipping Plane Position"
              onChange={(e) => setClipPos(Number(e.target.value))}
              className="h-1 flex-1 cursor-pointer accent-violet-400"
            />
            <span className="font-mono text-[10px] text-slate-400 w-8 text-right">
              {clipPos}%
            </span>
          </>
        )}

        <button
          type="button"
          onClick={() => onSyncMprChange?.(!syncMpr)}
          title="Sync 3D rotation to Axial/Sagittal/Coronal oblique MPR angles"
          aria-pressed={syncMpr}
          className={`ml-auto inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-indigo-500 ${
            syncMpr
              ? 'border-indigo-400/60 bg-indigo-500/20 text-indigo-300'
              : 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <Compass className="h-3 w-3" aria-hidden="true" />
          <span>Sync MPR</span>
        </button>
      </div>
    </div>
  );
}
