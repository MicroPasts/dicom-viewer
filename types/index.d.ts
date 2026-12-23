import type * as React from 'react';

export type ViewerTheme = 'light' | 'dark' | 'auto';
export type ViewerLayout = 'single' | 'mpr' | 'mpr-3d';
export type MeshExportFormat = 'glb' | 'stl' | 'obj';

export interface ArchaeologicalPreset {
  id: string;
  key: string;
  label: string;
  shortLabel: string;
  description: string;
  ww: number | null;
  wl: number | null;
  badgeColor: string;
  colorStops: Array<[number, number, number, number]>;
  opacityStops: Array<[number, number]>;
}

export interface VolumeMetadata {
  study: Record<string, unknown>;
  series: Record<string, unknown>;
  acquisition: Record<string, unknown>;
  scanner: Record<string, unknown>;
  geometry: Record<string, unknown>;
  paradata: Record<string, unknown>;
}

export interface VolumeData {
  data: Float32Array;
  dimensions: [number, number, number];
  spacing: [number, number, number];
  origin: [number, number, number];
  min: number;
  max: number;
  defaultWW: number;
  defaultWL: number;
  slicesCount: number;
  isSynthetic?: boolean;
  metadata: VolumeMetadata;
}

export interface DicomLoadedDetail {
  dimensions: [number, number, number];
  spacing: [number, number, number];
  slicesCount: number;
  isSynthetic: boolean;
  metadata: VolumeMetadata;
}

export interface SliceChangeDetail {
  axial: number;
  sagittal: number;
  coronal: number;
  dimensions?: [number, number, number];
}

export interface PresetChangeDetail {
  preset: string;
  label: string;
  ww: number;
  wl: number;
}

export interface DicomErrorDetail {
  message: string;
}

export interface DicomViewerProps {
  src?: string;
  theme?: ViewerTheme;
  layout?: ViewerLayout;
  preset?: string;
  showMetadata?: boolean;
  className?: string;
  onDicomLoaded?: (detail: DicomLoadedDetail) => void;
  onSliceChange?: (detail: SliceChangeDetail) => void;
  onPresetChange?: (detail: PresetChangeDetail) => void;
  onDicomError?: (detail: DicomErrorDetail) => void;
}

export const DicomViewer: React.FC<DicomViewerProps>;
export const Viewport2D: React.FC<Record<string, unknown>>;
export const Viewport3D: React.FC<Record<string, unknown>>;
export const Toolbar: React.FC<Record<string, unknown>>;
export const MetadataPanel: React.FC<Record<string, unknown>>;
export const ThemeToggle: React.FC<{ theme: ViewerTheme; onChange?: (t: ViewerTheme) => void }>;

export function useDicomLoader(options?: {
  src?: string;
  onLoaded?: (vol: VolumeData) => void;
  onError?: (err: Error) => void;
}): {
  volume: VolumeData | null;
  loading: boolean;
  progress: { loaded: number; total: number; stage: string };
  error: string | null;
  sourceLabel: string;
  loadFiles: (files: FileList | File[]) => Promise<void>;
  loadUrl: (url: string) => Promise<void>;
  loadSynthetic: (specimen?: string) => void;
  reset: () => void;
};

export function useWindowLevel(options?: {
  initialPreset?: string;
  volume?: VolumeData | null;
  onPresetChange?: (detail: PresetChangeDetail) => void;
}): {
  ww: number;
  wl: number;
  activePreset: string;
  inverted: boolean;
  applyPreset: (presetId: string, volOverride?: VolumeData | null) => void;
  setWindowLevel: (ww: number, wl: number) => void;
  adjustWindowLevel: (deltaWW: number, deltaWL: number) => void;
  toggleInvert: () => void;
  resetWindowLevel: () => void;
};

export const ARCHAEOLOGICAL_PRESETS: ArchaeologicalPreset[];
export function resolvePreset(id?: string): ArchaeologicalPreset;
export function getPresetWindowLevel(
  presetId: string,
  volumeStats?: { min?: number; max?: number } | null
): { ww: number; wl: number; preset: ArchaeologicalPreset };
export function getDefaultIsoValue(
  presetId: string,
  volume?: { min?: number; max?: number } | null
): number;

export interface ParsedDicomSlice {
  fileName: string;
  rows: number;
  cols: number;
  scalars: Float32Array;
  pixelSpacing: number[];
  sliceThickness: number;
  spacingBetweenSlices: number;
  imagePositionPatient: number[];
  imageOrientationPatient: number[];
  instanceNumber: number;
  sliceLocation: number;
  windowCenter?: number;
  windowWidth?: number;
  metadata: VolumeMetadata;
}

export function parseDicomFrames(arrayBuffer: ArrayBuffer, fileName?: string): ParsedDicomSlice[];
export function parseDicomBuffer(arrayBuffer: ArrayBuffer, fileName?: string): ParsedDicomSlice;
export function buildVolumeFromSlices(slices: ParsedDicomSlice[]): VolumeData;
export function generateSyntheticArchaeologicalVolume(specimen?: string): VolumeData;

export interface ExtractedMesh {
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
  vertexCount: number;
  triangleCount: number;
  isoValue: number;
}

export function extractIsosurfaceMesh(volume: VolumeData, isoValue?: number): ExtractedMesh;
export function exportToSTL(mesh: ExtractedMesh): Uint8Array;
export function exportToOBJ(mesh: ExtractedMesh, objectName?: string): string;
export function exportToGLB(mesh: ExtractedMesh, objectName?: string): Uint8Array;
export function downloadVolumeMesh(
  volume: VolumeData,
  options?: {
    format?: MeshExportFormat;
    preset?: string;
    isoValue?: number;
    fileName?: string;
  }
): {
  blob: Blob;
  fileName: string;
  format: MeshExportFormat;
  isoValue: number;
  vertexCount: number;
  triangleCount: number;
};

export function formatDicomDate(raw?: string): string;
export function formatDicomTime(raw?: string): string;
export function formatPersonName(raw?: string): string;
export function formatNumber(val: unknown, decimals?: number, unit?: string): string;
export function formatPixelSpacing(spacing?: number[]): string;
export function formatBytes(bytes: number): string;

export class MicroPastsDicomViewerElement extends HTMLElement {
  src: string;
  theme: ViewerTheme;
  layout: ViewerLayout;
  preset: string;
  showMetadata: boolean;
}

export function registerDicomViewer(tagName?: string): void;

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'micropasts-dicom-viewer': React.DetailedHTMLProps<
        React.HTMLAttributes<MicroPastsDicomViewerElement>,
        MicroPastsDicomViewerElement
      > & {
        src?: string;
        theme?: ViewerTheme;
        layout?: ViewerLayout;
        preset?: string;
        'show-metadata'?: string | boolean;
      };
    }
  }
}
