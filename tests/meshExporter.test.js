import { describe, it, expect, beforeAll } from 'vitest';

beforeAll(() => {
  if (typeof globalThis.window === 'undefined') {
    globalThis.window = { location: { search: '' } };
  }
});

describe('3D Mesh Exporter (STL / OBJ / GLB)', () => {
  it('extracts an isosurface from the synthetic amphora and serializes STL, OBJ, and GLB', async () => {
    const { generateSyntheticArchaeologicalVolume } = await import(
      '../src/utils/syntheticVolume'
    );
    const { extractIsosurfaceMesh, exportToSTL, exportToOBJ, exportToGLB } = await import(
      '../src/utils/meshExporter'
    );

    const vol = generateSyntheticArchaeologicalVolume('amphora');
    const mesh = extractIsosurfaceMesh(vol, 450);

    expect(mesh.vertexCount).toBeGreaterThan(1000);
    expect(mesh.triangleCount).toBeGreaterThan(1000);

    const stl = exportToSTL(mesh);
    expect(stl.byteLength).toBe(84 + mesh.triangleCount * 50);

    const obj = exportToOBJ(mesh, 'amphora');
    expect(obj.startsWith('# Exported by @micropasts/dicom-viewer\no amphora')).toBe(true);

    const glb = exportToGLB(mesh, 'amphora');
    const view = new DataView(glb.buffer);
    expect(view.getUint32(0, true)).toBe(0x46546c67); // 'glTF'
    expect(view.getUint32(4, true)).toBe(2); // glTF v2
  });
});
