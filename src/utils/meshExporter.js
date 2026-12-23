import vtkImageMarchingCubes from '@kitware/vtk.js/Filters/General/ImageMarchingCubes';
import { createVtkImageData } from './vtkVolumeHelper';
import { getDefaultIsoValue } from './presets';

export { getDefaultIsoValue };

/**
 * Extract a triangulated 3D surface mesh from a VolumeData object using Marching Cubes.
 */
export function extractIsosurfaceMesh(volume, isoValue = 300) {
  const imageData = createVtkImageData(volume);
  if (!imageData) {
    throw new Error('No volume data available to extract 3D mesh.');
  }

  const mc = vtkImageMarchingCubes.newInstance({
    contourValue: isoValue,
    computeNormals: true,
    mergePoints: true,
  });
  mc.setInputData(imageData);
  mc.update();

  const polyData = mc.getOutputData();
  const pointsData = polyData.getPoints()?.getData();
  const polysData = polyData.getPolys()?.getData();

  if (!pointsData || pointsData.length === 0 || !polysData || polysData.length === 0) {
    throw new Error(
      `No surface geometry found at threshold ${isoValue} HU. Try switching material presets.`
    );
  }

  const positions = new Float32Array(pointsData);
  const normalsArr = polyData.getPointData()?.getNormals()?.getData();
  const normals = normalsArr ? new Float32Array(normalsArr) : computeVertexNormals(positions, polysData);

  // Fan-triangulate polygon array [n, i0, i1, ..., in-1, ...]
  const triIndices = [];
  let ptr = 0;
  while (ptr < polysData.length) {
    const n = polysData[ptr++];
    if (n >= 3) {
      const v0 = polysData[ptr];
      for (let k = 1; k < n - 1; k++) {
        triIndices.push(v0, polysData[ptr + k], polysData[ptr + k + 1]);
      }
    }
    ptr += n;
  }

  if (triIndices.length === 0) {
    throw new Error(`Extracted mesh at ${isoValue} HU contains zero triangles.`);
  }

  const indices = new Uint32Array(triIndices);
  return {
    positions,
    normals,
    indices,
    vertexCount: positions.length / 3,
    triangleCount: indices.length / 3,
    isoValue,
  };
}

function computeVertexNormals(positions, polysData) {
  const normals = new Float32Array(positions.length);
  let ptr = 0;
  while (ptr < polysData.length) {
    const n = polysData[ptr++];
    if (n >= 3) {
      const i0 = polysData[ptr] * 3;
      const i1 = polysData[ptr + 1] * 3;
      const i2 = polysData[ptr + 2] * 3;
      const ax = positions[i1] - positions[i0];
      const ay = positions[i1 + 1] - positions[i0 + 1];
      const az = positions[i1 + 2] - positions[i0 + 2];
      const bx = positions[i2] - positions[i0];
      const by = positions[i2 + 1] - positions[i0 + 1];
      const bz = positions[i2 + 2] - positions[i0 + 2];
      const nx = ay * bz - az * by;
      const ny = az * bx - ax * bz;
      const nz = ax * by - ay * bx;
      for (let k = 0; k < n; k++) {
        const idx = polysData[ptr + k] * 3;
        normals[idx] += nx;
        normals[idx + 1] += ny;
        normals[idx + 2] += nz;
      }
    }
    ptr += n;
  }
  for (let i = 0; i < normals.length; i += 3) {
    const len = Math.hypot(normals[i], normals[i + 1], normals[i + 2]) || 1;
    normals[i] /= len;
    normals[i + 1] /= len;
    normals[i + 2] /= len;
  }
  return normals;
}

/**
 * Serialize mesh to binary STL (Uint8Array).
 */
export function exportToSTL(mesh) {
  const { positions, indices, triangleCount } = mesh;
  const buffer = new ArrayBuffer(84 + triangleCount * 50);
  const view = new DataView(buffer);

  // 80-byte ASCII header
  const header = 'MicroPasts DICOM Viewer Binary STL (mm)';
  for (let i = 0; i < Math.min(80, header.length); i++) {
    view.setUint8(i, header.charCodeAt(i));
  }
  view.setUint32(80, triangleCount, true);

  let offset = 84;
  for (let t = 0; t < triangleCount; t++) {
    const i0 = indices[t * 3] * 3;
    const i1 = indices[t * 3 + 1] * 3;
    const i2 = indices[t * 3 + 2] * 3;

    const ax = positions[i1] - positions[i0];
    const ay = positions[i1 + 1] - positions[i0 + 1];
    const az = positions[i1 + 2] - positions[i0 + 2];
    const bx = positions[i2] - positions[i0];
    const by = positions[i2 + 1] - positions[i0 + 1];
    const bz = positions[i2 + 2] - positions[i0 + 2];

    let nx = ay * bz - az * by;
    let ny = az * bx - ax * bz;
    let nz = ax * by - ay * bx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len;
    ny /= len;
    nz /= len;

    view.setFloat32(offset, nx, true);
    view.setFloat32(offset + 4, ny, true);
    view.setFloat32(offset + 8, nz, true);

    view.setFloat32(offset + 12, positions[i0], true);
    view.setFloat32(offset + 16, positions[i0 + 1], true);
    view.setFloat32(offset + 20, positions[i0 + 2], true);

    view.setFloat32(offset + 24, positions[i1], true);
    view.setFloat32(offset + 28, positions[i1 + 1], true);
    view.setFloat32(offset + 32, positions[i1 + 2], true);

    view.setFloat32(offset + 36, positions[i2], true);
    view.setFloat32(offset + 40, positions[i2 + 1], true);
    view.setFloat32(offset + 44, positions[i2 + 2], true);

    view.setUint16(offset + 48, 0, true);
    offset += 50;
  }

  return new Uint8Array(buffer);
}

/**
 * Serialize mesh to Wavefront OBJ (string).
 */
export function exportToOBJ(mesh, objectName = 'dicom_surface') {
  const { positions, normals, indices, vertexCount, triangleCount } = mesh;
  const lines = [`# Exported by @micropasts/dicom-viewer`, `o ${objectName}`];

  for (let i = 0; i < vertexCount; i++) {
    const o = i * 3;
    lines.push(`v ${positions[o].toFixed(4)} ${positions[o + 1].toFixed(4)} ${positions[o + 2].toFixed(4)}`);
  }
  for (let i = 0; i < vertexCount; i++) {
    const o = i * 3;
    lines.push(`vn ${normals[o].toFixed(4)} ${normals[o + 1].toFixed(4)} ${normals[o + 2].toFixed(4)}`);
  }
  for (let t = 0; t < triangleCount; t++) {
    const a = indices[t * 3] + 1;
    const b = indices[t * 3 + 1] + 1;
    const c = indices[t * 3 + 2] + 1;
    lines.push(`f ${a}//${a} ${b}//${b} ${c}//${c}`);
  }

  return lines.join('\n');
}

/**
 * Serialize mesh to binary glTF 2.0 (.glb Uint8Array), compatible with Three.js / @micropasts/glb-model-viewer.
 */
export function exportToGLB(mesh, objectName = 'dicom_surface') {
  const { positions, normals, indices, vertexCount } = mesh;

  // Compute bounding box for POSITION accessor (required by glTF 2.0 spec)
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < vertexCount; i++) {
    const o = i * 3;
    for (let k = 0; k < 3; k++) {
      const v = positions[o + k];
      if (v < min[k]) min[k] = v;
      if (v > max[k]) max[k] = v;
    }
  }

  const posBytes = positions.byteLength;
  const normBytes = normals.byteLength;
  const idxBytes = indices.byteLength;
  const binLength = Math.ceil((posBytes + normBytes + idxBytes) / 4) * 4;

  const gltf = {
    asset: {
      version: '2.0',
      generator: '@micropasts/dicom-viewer',
    },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0, name: objectName }],
    materials: [
      {
        name: 'ArchaeologicalSurface',
        pbrMetallicRoughness: {
          baseColorFactor: [0.85, 0.78, 0.68, 1.0],
          metallicFactor: 0.05,
          roughnessFactor: 0.75,
        },
        doubleSided: true,
      },
    ],
    meshes: [
      {
        name: objectName,
        primitives: [
          {
            attributes: { POSITION: 0, NORMAL: 1 },
            indices: 2,
            material: 0,
          },
        ],
      },
    ],
    buffers: [{ byteLength: binLength }],
    bufferViews: [
      { buffer: 0, byteOffset: 0, byteLength: posBytes, target: 34962 },
      { buffer: 0, byteOffset: posBytes, byteLength: normBytes, target: 34962 },
      { buffer: 0, byteOffset: posBytes + normBytes, byteLength: idxBytes, target: 34963 },
    ],
    accessors: [
      {
        bufferView: 0,
        componentType: 5126, // FLOAT
        count: vertexCount,
        type: 'VEC3',
        min,
        max,
      },
      {
        bufferView: 1,
        componentType: 5126, // FLOAT
        count: vertexCount,
        type: 'VEC3',
      },
      {
        bufferView: 2,
        componentType: 5125, // UNSIGNED_INT
        count: indices.length,
        type: 'SCALAR',
      },
    ],
  };

  const encoder = new TextEncoder();
  const jsonRaw = encoder.encode(JSON.stringify(gltf));
  const jsonPaddedLen = Math.ceil(jsonRaw.length / 4) * 4;
  const totalLen = 12 + 8 + jsonPaddedLen + 8 + binLength;

  const glb = new Uint8Array(totalLen);
  const view = new DataView(glb.buffer);

  // GLB Header
  view.setUint32(0, 0x46546c67, true); // 'glTF'
  view.setUint32(4, 2, true); // version 2
  view.setUint32(8, totalLen, true);

  // JSON Chunk
  view.setUint32(12, jsonPaddedLen, true);
  view.setUint32(16, 0x4e4f534a, true); // 'JSON'
  glb.set(jsonRaw, 20);
  for (let i = jsonRaw.length; i < jsonPaddedLen; i++) {
    glb[20 + i] = 0x20; // space padding
  }

  // BIN Chunk
  const binHeaderOffset = 20 + jsonPaddedLen;
  view.setUint32(binHeaderOffset, binLength, true);
  view.setUint32(binHeaderOffset + 4, 0x004e4942, true); // 'BIN\0'

  const binStart = binHeaderOffset + 8;
  glb.set(new Uint8Array(positions.buffer, positions.byteOffset, posBytes), binStart);
  glb.set(new Uint8Array(normals.buffer, normals.byteOffset, normBytes), binStart + posBytes);
  glb.set(new Uint8Array(indices.buffer, indices.byteOffset, idxBytes), binStart + posBytes + normBytes);

  return glb;
}

/**
 * Extract an isosurface from a DICOM volume and trigger a browser download in STL, OBJ, or GLB format.
 */
export function downloadVolumeMesh(
  volume,
  { format = 'glb', preset = 'bone', isoValue, fileName } = {}
) {
  const fmt = String(format).toLowerCase();
  if (!['stl', 'obj', 'glb'].includes(fmt)) {
    throw new Error(`Unsupported 3D export format "${format}". Use "stl", "obj", or "glb".`);
  }

  const threshold = Number.isFinite(isoValue) ? isoValue : getDefaultIsoValue(preset, volume);
  const mesh = extractIsosurfaceMesh(volume, threshold);

  const baseName =
    fileName ||
    (volume?.metadata?.study?.patientId || 'dicom-specimen')
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-');
  const fullName = `${baseName}-${preset}.${fmt}`;

  let blob;
  if (fmt === 'stl') {
    blob = new Blob([exportToSTL(mesh)], { type: 'model/stl' });
  } else if (fmt === 'obj') {
    blob = new Blob([exportToOBJ(mesh, baseName)], { type: 'text/plain;charset=utf-8' });
  } else {
    blob = new Blob([exportToGLB(mesh, baseName)], { type: 'model/gltf-binary' });
  }

  if (typeof document !== 'undefined') {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fullName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return {
    blob,
    fileName: fullName,
    format: fmt,
    isoValue: threshold,
    vertexCount: mesh.vertexCount,
    triangleCount: mesh.triangleCount,
  };
}
