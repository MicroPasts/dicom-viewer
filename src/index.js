export { DicomViewer } from './components/DicomViewer';
export { Viewport2D } from './components/Viewport2D';
export { Viewport3D } from './components/Viewport3D';
export { Toolbar } from './components/Toolbar';
export { MetadataPanel } from './components/MetadataPanel';
export { ThemeToggle } from './components/ThemeToggle';

export { useDicomLoader } from './hooks/useDicomLoader';
export { useWindowLevel } from './hooks/useWindowLevel';

export { parseDicomBuffer, parseDicomFrames, buildVolumeFromSlices } from './utils/dicomParser';
export { generateSyntheticArchaeologicalVolume } from './utils/syntheticVolume';
export {
  extractIsosurfaceMesh,
  exportToSTL,
  exportToOBJ,
  exportToGLB,
  downloadVolumeMesh,
  getDefaultIsoValue,
} from './utils/meshExporter';
export {
  ARCHAEOLOGICAL_PRESETS,
  resolvePreset,
  getPresetWindowLevel,
} from './utils/presets';
export {
  formatDicomDate,
  formatDicomTime,
  formatPersonName,
  formatNumber,
  formatPixelSpacing,
  formatBytes,
} from './utils/formatters';

export {
  MicroPastsDicomViewerElement,
  registerDicomViewer,
} from './web-component';
