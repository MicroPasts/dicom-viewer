# `@micropasts/dicom-viewer`

[![CI](https://github.com/micropasts/dicom-viewer/actions/workflows/ci.yml/badge.svg)](https://github.com/micropasts/dicom-viewer/actions/workflows/ci.yml)
[![Publish](https://github.com/micropasts/dicom-viewer/actions/workflows/publish.yml/badge.svg)](https://github.com/micropasts/dicom-viewer/actions/workflows/publish.yml)
[![npm version](https://img.shields.io/npm/v/%40micropasts%2Fdicom-viewer)](https://www.npmjs.com/package/@micropasts/dicom-viewer)
[![npm downloads](https://img.shields.io/npm/dm/%40micropasts%2Fdicom-viewer)](https://www.npmjs.com/package/@micropasts/dicom-viewer)
[![GitHub release](https://img.shields.io/github/v/release/micropasts/dicom-viewer)](https://github.com/micropasts/dicom-viewer/releases)
[![License](https://img.shields.io/github/license/micropasts/dicom-viewer)](https://github.com/micropasts/dicom-viewer/blob/main/LICENSE)
[![Live Demo](https://img.shields.io/badge/demo-GitHub%20Pages-4338ca)](https://micropasts.github.io/dicom-viewer/)

A modular, zero-backend, open-source DICOM CT viewer web component (`<micropasts-dicom-viewer>`) and React library tailored for **archaeological, osteological, and museum CT scan datasets** (mummies, skeletal remains, ceramic inclusions, metal artifacts, geological cores).

Follows the architectural conventions and UI design language of [`micropasts/glb-viewer`](https://github.com/micropasts/glb-viewer).

---

## Features

- **Open Shadow DOM Encapsulation**: Compiled Tailwind CSS is injected directly into the ShadowRoot via `adoptedStyleSheets` (with `<style>` fallback). Host page CSS never leaks in and viewer styles never leak out.
- **Zero-Backend Client-Side Processing**: Drag-and-drop or pick local `.dcm` files, entire folders, or `.zip` archives — parsed 100% in-browser with no server upload.
- **Linked 2D MPR & 3D Volume Rendering**: Synchronized Axial, Sagittal, and Coronal views with crosshairs, plus optional 3D volume rendering with archaeological material transfer functions.
- **Archaeological Material Presets**: Instant Window/Level & 3D opacity/color presets for *Bone / Osteology*, *Ceramic / Terracotta*, *Metal / Bronze / Iron*, *Organic / Mummy*, *Geological / Core*, and *Full Range*.
- **Physical Measurements**: Length (`mm`), Angle (`°`), and ROI intensity (`HU`) readout calibrated from DICOM `PixelSpacing` and `SliceThickness`.
- **Metadata & Heritage Paradata Drawer**: Collapsible DICOM tag inspector (Study, Series, Acquisition, Pixel Geometry, Scanner) with auto-collapsing long text (> 300 chars) and a Heritage Paradata tab.
- **Light & Dark Slate Theme**: Supports `"light"`, `"dark"`, and `"auto"` modes toggled inside the Shadow DOM root.

---

## Rendering Engine Choice: VTK.js

`@micropasts/dicom-viewer` uses **VTK.js** (`@kitware/vtk.js`) paired with `dicom-parser` and `fflate` rather than Cornerstone3D:

1. **Clean Shadow DOM Integration**: `vtkGenericRenderWindow` attaches directly to a container DOM element inside the ShadowRoot without global `document.getElementById` lookups or external worker scripts.
2. **Zero COOP/COEP or WASM Worker Overhead**: Works out of the box on static hosting such as GitHub Pages (`base: './'`) and in both ES and UMD bundles without `SharedArrayBuffer` headers.
3. **Unified 2D MPR + 3D Volume Pipeline**: A single `vtkImageData` volume powers both linked 2D slice viewports (`vtkImageSlice` / `vtkImageMapper`) and 3D raycast volume rendering (`vtkVolume` / `vtkVolumeMapper`) with material transfer functions.

---

## Installation

```bash
npm install @micropasts/dicom-viewer
```

Peer dependencies: `react >= 18.0.0`, `react-dom >= 18.0.0`.

---

## Quick Start

### 1. Shadow DOM Web Component (HTML)

```html
<script type="module">
  import '@micropasts/dicom-viewer';
</script>

<micropasts-dicom-viewer
  src="synthetic://amphora"
  theme="dark"
  layout="mpr-3d"
  preset="ceramic"
  show-metadata="false"
  style="display: block; height: 640px;"
></micropasts-dicom-viewer>
```

### 2. React JSX Component

```jsx
import { DicomViewer } from '@micropasts/dicom-viewer';

export function ArtifactViewer() {
  return (
    <div style={{ height: '640px', width: '100%' }}>
      <DicomViewer
        src="/scans/vessel-series.zip"
        theme="dark"
        layout="mpr-3d"
        preset="ceramic"
        showMetadata={true}
        onDicomLoaded={(info) => console.log('Loaded:', info)}
      />
    </div>
  );
}
```

---

## API Reference

### Attributes & Properties

| Attribute | JS Property | Values | Default | Description |
| --- | --- | --- | --- | --- |
| `src` | `src` | URL, `.json` manifest, `.zip`, or `synthetic://amphora` | `""` | Data source to load automatically |
| `theme` | `theme` | `"light"` \| `"dark"` \| `"auto"` | `"dark"` | Slate palette mode inside Shadow DOM |
| `layout` | `layout` | `"single"` \| `"mpr"` \| `"mpr-3d"` | `"mpr"` | Viewport layout configuration |
| `preset` | `preset` | `"bone"` \| `"ceramic"` \| `"metal"` \| `"soft-tissue"` \| `"geological"` \| `"full"` | `"bone"` | Material Window/Level & 3D preset |
| `show-metadata` | `showMetadata` | `"true"` \| `"false"` | `"false"` | Controls metadata & paradata drawer |

### Custom DOM Events (`bubbles: true, composed: true`)

- `dicom-loaded`: `{ dimensions, spacing, slicesCount, isSynthetic, metadata }`
- `slice-change`: `{ axial, sagittal, coronal, dimensions }`
- `preset-change`: `{ preset, label, ww, wl }`
- `dicom-error`: `{ message }`

### Keyboard Shortcuts

- `ArrowUp` / `K`: Step forward through axial slices
- `ArrowDown` / `J`: Step backward through axial slices
- `1`–`6`: Switch material presets
- `R`: Reset camera, crosshairs, and Window/Level
- `M`: Toggle metadata & paradata drawer

---

## Development & Build Scripts

```bash
# Start local demo dev server
npm run dev

# Build reusable ES & UMD library bundles into dist/
npm run build

# Build GitHub Pages demo & documentation site into docs/
npm run build:docs
```

---

## AI-Assisted Development Disclosure

Portions of this codebase, including component scaffolding, VTK.js Shadow DOM integration, procedural CT phantom generation, and documentation, were developed with assistance from AI coding tools alongside human architectural direction, review, and verification.

## License

MPL-2.0
