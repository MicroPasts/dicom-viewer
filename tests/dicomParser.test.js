import { describe, it, expect } from 'vitest';
import { buildVolumeFromSlices } from '../src/utils/dicomParser';

describe('DICOM Volume Builder', () => {
  it('sorts slices by ImagePositionPatient Z and computes zSpacing', () => {
    const makeSlice = (z, val) => ({
      fileName: `slice_${z}.dcm`,
      rows: 2,
      cols: 2,
      scalars: new Float32Array([val, val + 1, val + 2, val + 3]),
      pixelSpacing: [0.5, 0.5],
      sliceThickness: 1.0,
      spacingBetweenSlices: 1.5,
      imagePositionPatient: [0, 0, z],
      instanceNumber: z,
      sliceLocation: z,
      metadata: { study: {}, series: {}, acquisition: {}, scanner: {}, geometry: {}, paradata: {} },
    });

    const vol = buildVolumeFromSlices([makeSlice(3.0, 200), makeSlice(1.5, 100)]);
    expect(vol.dimensions).toEqual([2, 2, 2]);
    expect(vol.spacing).toEqual([0.5, 0.5, 1.5]);
    expect(vol.min).toBe(100);
    expect(vol.max).toBe(203);
    expect(Array.from(vol.data.slice(0, 4))).toEqual([100, 101, 102, 103]);
  });

  it('throws on dimension mismatch across slices', () => {
    const s1 = {
      rows: 2,
      cols: 2,
      scalars: new Float32Array(4),
      imagePositionPatient: [0, 0, 0],
      metadata: { geometry: {} },
    };
    const s2 = {
      rows: 4,
      cols: 4,
      scalars: new Float32Array(16),
      imagePositionPatient: [0, 0, 1],
      metadata: { geometry: {} },
    };
    expect(() => buildVolumeFromSlices([s1, s2])).toThrow(/dimension mismatch/i);
  });
});
