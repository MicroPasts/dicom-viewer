/**
 * Archaeological, osteological, and museum CT Window/Level presets
 * and 3D volume transfer function definitions.
 */

export const ARCHAEOLOGICAL_PRESETS = [
  {
    id: 'bone',
    key: '1',
    label: 'Bone / Osteology',
    shortLabel: 'Bone',
    description: 'High-density skeletal tissue, cortical bone, trabeculae & dentition',
    ww: 1800,
    wl: 400,
    badgeColor: 'amber',
    // 3D transfer function stops: [HU, r, g, b] and [HU, opacity]
    colorStops: [
      [-1000, 0.0, 0.0, 0.0],
      [150, 0.55, 0.42, 0.3],
      [450, 0.92, 0.86, 0.72],
      [1200, 1.0, 0.98, 0.92],
      [2500, 1.0, 1.0, 1.0],
    ],
    opacityStops: [
      [-1000, 0.0],
      [120, 0.0],
      [300, 0.25],
      [800, 0.75],
      [1800, 0.95],
    ],
  },
  {
    id: 'ceramic',
    key: '2',
    label: 'Ceramic / Terracotta',
    shortLabel: 'Ceramic',
    description: 'Clay matrix, mineral temper inclusions, slip layers & internal voids',
    ww: 2400,
    wl: 900,
    badgeColor: 'orange',
    colorStops: [
      [-1000, 0.0, 0.0, 0.0],
      [100, 0.48, 0.24, 0.14],
      [750, 0.78, 0.43, 0.26],
      [1400, 0.93, 0.68, 0.45],
      [2500, 1.0, 0.92, 0.8],
    ],
    opacityStops: [
      [-1000, 0.0],
      [80, 0.0],
      [350, 0.22],
      [1000, 0.65],
      [2200, 0.92],
    ],
  },
  {
    id: 'metal',
    key: '3',
    label: 'Metal / Bronze / Iron',
    shortLabel: 'Metal',
    description: 'Wide dynamic range to suppress beam-hardening streak glare',
    ww: 4500,
    wl: 2200,
    badgeColor: 'sky',
    colorStops: [
      [-1000, 0.0, 0.0, 0.0],
      [800, 0.25, 0.35, 0.45],
      [1800, 0.55, 0.72, 0.85],
      [3000, 0.85, 0.92, 0.98],
      [4500, 1.0, 1.0, 1.0],
    ],
    opacityStops: [
      [-1000, 0.0],
      [750, 0.0],
      [1400, 0.3],
      [2600, 0.82],
      [4200, 0.98],
    ],
  },
  {
    id: 'soft-tissue',
    key: '4',
    label: 'Organic / Mummy',
    shortLabel: 'Organic',
    description: 'Low-density linen wrappings, desiccated tissue, resin & wood',
    ww: 600,
    wl: -100,
    badgeColor: 'emerald',
    colorStops: [
      [-1000, 0.0, 0.0, 0.0],
      [-550, 0.42, 0.36, 0.28],
      [-200, 0.72, 0.58, 0.44],
      [150, 0.9, 0.78, 0.62],
      [700, 1.0, 0.96, 0.88],
    ],
    opacityStops: [
      [-1000, 0.0],
      [-650, 0.0],
      [-400, 0.14],
      [-100, 0.42],
      [400, 0.8],
    ],
  },
  {
    id: 'geological',
    key: '5',
    label: 'Geological / Core',
    shortLabel: 'Geo Core',
    description: 'Sediment stratigraphy, matrix density & fossilised inclusions',
    ww: 3000,
    wl: 1200,
    badgeColor: 'violet',
    colorStops: [
      [-1000, 0.0, 0.0, 0.0],
      [200, 0.32, 0.34, 0.38],
      [1000, 0.58, 0.6, 0.62],
      [1900, 0.82, 0.78, 0.7],
      [3000, 0.98, 0.95, 0.88],
    ],
    opacityStops: [
      [-1000, 0.0],
      [150, 0.0],
      [500, 0.22],
      [1400, 0.68],
      [2800, 0.94],
    ],
  },
  {
    id: 'full',
    key: '6',
    label: 'Full Range',
    shortLabel: 'Full',
    description: 'Auto-scaled to full dataset minimum and maximum intensity',
    ww: null,
    wl: null,
    badgeColor: 'slate',
    colorStops: [
      [-1000, 0.0, 0.0, 0.0],
      [0, 0.45, 0.45, 0.48],
      [1000, 0.82, 0.82, 0.85],
      [2500, 1.0, 1.0, 1.0],
    ],
    opacityStops: [
      [-1000, 0.0],
      [-200, 0.05],
      [500, 0.45],
      [2000, 0.9],
    ],
  },
];

const PRESET_ALIASES = {
  osteology: 'bone',
  skeletal: 'bone',
  terracotta: 'ceramic',
  pottery: 'ceramic',
  void: 'ceramic',
  bronze: 'metal',
  iron: 'metal',
  organic: 'soft-tissue',
  mummy: 'soft-tissue',
  textile: 'soft-tissue',
  textiles: 'soft-tissue',
  soft: 'soft-tissue',
  geo: 'geological',
  core: 'geological',
  stratigraphy: 'geological',
  auto: 'full',
  'full-range': 'full',
};

export function resolvePreset(id) {
  if (!id) return ARCHAEOLOGICAL_PRESETS[0];
  const normalized = String(id).trim().toLowerCase();
  const targetId = PRESET_ALIASES[normalized] || normalized;
  return ARCHAEOLOGICAL_PRESETS.find((p) => p.id === targetId) || ARCHAEOLOGICAL_PRESETS[0];
}

export function getPresetWindowLevel(presetId, volumeStats) {
  const preset = resolvePreset(presetId);
  if (preset.ww !== null && preset.wl !== null) {
    return { ww: preset.ww, wl: preset.wl, preset };
  }
  const min = Number.isFinite(volumeStats?.min) ? volumeStats.min : -1000;
  const max = Number.isFinite(volumeStats?.max) ? volumeStats.max : 3000;
  const ww = Math.max(1, Math.round(max - min));
  const wl = Math.round((max + min) / 2);
  return { ww, wl, preset };
}

const PRESET_ISO_THRESHOLDS = {
  bone: 300,
  ceramic: 450,
  metal: 1400,
  'soft-tissue': -350,
  geological: 500,
};

export function getDefaultIsoValue(presetId, volume) {
  const preset = resolvePreset(presetId);
  if (preset.id in PRESET_ISO_THRESHOLDS) {
    const t = PRESET_ISO_THRESHOLDS[preset.id];
    if (volume && Number.isFinite(volume.min) && Number.isFinite(volume.max)) {
      if (t >= volume.min && t <= volume.max) return t;
    } else {
      return t;
    }
  }
  if (volume && Number.isFinite(volume.min) && Number.isFinite(volume.max)) {
    return Math.round((volume.min + volume.max) / 2);
  }
  return 300;
}
