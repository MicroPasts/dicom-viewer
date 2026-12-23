import { describe, it, expect } from 'vitest';
import {
  ARCHAEOLOGICAL_PRESETS,
  resolvePreset,
  getPresetWindowLevel,
  getDefaultIsoValue,
} from '../src/utils/presets';

describe('Archaeological Presets', () => {
  it('exposes 6 distinct material presets', () => {
    expect(ARCHAEOLOGICAL_PRESETS).toHaveLength(6);
    expect(ARCHAEOLOGICAL_PRESETS.map((p) => p.id)).toEqual([
      'bone',
      'ceramic',
      'metal',
      'soft-tissue',
      'geological',
      'full',
    ]);
  });

  it('resolves aliases and defaults gracefully', () => {
    expect(resolvePreset('terracotta').id).toBe('ceramic');
    expect(resolvePreset('mummy').id).toBe('soft-tissue');
    expect(resolvePreset('bronze').id).toBe('metal');
    expect(resolvePreset('unknown-preset').id).toBe('bone');
  });

  it('computes dynamic full-range WW/WL from volume min/max', () => {
    const res = getPresetWindowLevel('full', { min: -1000, max: 3000 });
    expect(res.ww).toBe(4000);
    expect(res.wl).toBe(1000);
  });

  it('returns calibrated HU thresholds for 3D isosurface export', () => {
    const vol = { min: -1000, max: 3200 };
    expect(getDefaultIsoValue('ceramic', vol)).toBe(450);
    expect(getDefaultIsoValue('metal', vol)).toBe(1400);
    expect(getDefaultIsoValue('full', vol)).toBe(1100);
  });
});
