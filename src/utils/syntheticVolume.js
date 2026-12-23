/**
 * Procedural Archaeological CT Volume Generator
 *
 * Generates a realistic 128 x 128 x 96 voxel CT dataset of a buried
 * Roman-era ceramic amphora containing a bronze fibula pin, bone fragments,
 * mineral temper inclusions, and soil/linen stratigraphy — calibrated in
 * Hounsfield Units (HU) so all archaeological presets respond realistically.
 */

export function generateSyntheticArchaeologicalVolume(specimen = 'amphora') {
  const cols = 128;
  const rows = 128;
  const numSlices = 96;
  const spacing = [0.65, 0.65, 0.85]; // mm
  const data = new Float32Array(cols * rows * numSlices);

  const cx = cols / 2;
  const cy = rows / 2;

  let min = Infinity;
  let max = -Infinity;

  // Deterministic pseudo-random hash for mineral inclusions & soil texture
  const hash = (x, y, z) => {
    let n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
    return n - Math.floor(n);
  };

  for (let z = 0; z < numSlices; z++) {
    const nz = (z - numSlices / 2) / (numSlices / 2); // -1 to 1

    // Amphora profile radius along Z
    let outerR = 0;
    let wallThickness = 5.5;
    if (nz > -0.78 && nz < 0.78) {
      if (nz < -0.45) {
        // Tapered base
        const t = (nz + 0.78) / 0.33;
        outerR = 10 + t * 28;
      } else if (nz < 0.3) {
        // Belly
        const t = (nz + 0.45) / 0.75;
        outerR = 38 + Math.sin(t * Math.PI) * 8;
      } else if (nz < 0.58) {
        // Shoulder -> neck
        const t = (nz - 0.3) / 0.28;
        outerR = 38 * (1 - t) + 15 * t;
      } else {
        // Neck & rim flare
        const t = (nz - 0.58) / 0.2;
        outerR = 15 + (t > 0.75 ? 5 : 0);
      }
    }

    for (let y = 0; y < rows; y++) {
      const dy = y - cy;
      for (let x = 0; x < cols; x++) {
        const dx = x - cx;
        const r = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx);
        const idx = z * cols * rows + y * cols + x;

        // Ambient air (-1000 HU)
        let hu = -1000;

        // Subtle organic wrapping / soil matrix around lower half
        if (r < 54 && nz < 0.15) {
          const noise = (hash(x, y, z) - 0.5) * 90;
          hu = -320 + noise;
        }

        // Ceramic amphora wall (750 - 1150 HU) with quartz/grog temper inclusions (1500+ HU)
        if (outerR > 0 && r <= outerR && r >= outerR - wallThickness) {
          const temper = hash(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2));
          if (temper > 0.94) {
            hu = 1650 + temper * 350; // High-density mineral temper inclusion
          } else if (temper < 0.04) {
            hu = -450; // Micro-void / air pocket in clay
          } else {
            hu = 880 + (hash(x, y, z) - 0.5) * 140;
          }
        }

        // Twin handles on upper shoulder/neck
        if (nz >= 0.34 && nz <= 0.68) {
          const handleSide = Math.abs(dx) > 15 && Math.abs(dx) < 32 && Math.abs(dy) < 5;
          const handleArc = Math.abs(r - (26 - Math.abs(nz - 0.5) * 20)) < 3.5;
          if (handleSide && handleArc) {
            hu = 920 + (hash(x, y, z) - 0.5) * 100;
          }
        }

        // Internal air cavity inside amphora
        if (outerR > 0 && r < outerR - wallThickness) {
          hu = -960 + (hash(x, y, z) - 0.5) * 30;

          // Sediment fill at bottom of vessel (250 - 450 HU)
          if (nz < -0.2) {
            hu = 280 + (hash(x, y, z) - 0.5) * 160;
          }
        }

        // Osteological bone fragment resting inside (-0.35 < nz < 0.05)
        if (nz > -0.35 && nz < 0.05) {
          const bx = dx + 10;
          const by = dy - 6;
          const br = Math.sqrt(bx * bx + by * by);
          if (br < 8 && br > 4.2) {
            hu = 720 + (hash(x, y, z) - 0.5) * 120; // Cortical bone
          } else if (br <= 4.2) {
            hu = 180 + (hash(x, y, z) - 0.5) * 150; // Trabecular marrow
          }
        }

        // High-density bronze fibula / metal artifact inside (2800 - 3400 HU)
        if (nz > -0.15 && nz < 0.25) {
          const mx = dx - 11;
          const my = dy + 5;
          const mr = Math.sqrt(mx * mx + my * my);
          const bow = Math.abs(mr - 9) < 2.2 && Math.cos(angle) > -0.3;
          const pin = Math.abs(my) < 1.5 && Math.abs(mx) < 10;
          if (bow || pin) {
            hu = 3100 + (hash(x, y, z) - 0.5) * 200;
          }
        }

        data[idx] = hu;
        if (hu < min) min = hu;
        if (hu > max) max = hu;
      }
    }
  }

  return {
    data,
    dimensions: [cols, rows, numSlices],
    spacing,
    origin: [0, 0, 0],
    min,
    max,
    defaultWW: 2400,
    defaultWL: 900,
    slicesCount: numSlices,
    isSynthetic: true,
    metadata: {
      study: {
        patientName: 'Amphora Deposit (Sample)',
        patientId: 'MP-ARCH-2026-0042',
        studyDescription:
          'Procedural Roman-era ceramic amphora CT scan containing mineralized sediment, osteological bone fragment, and bronze fibula. Generated client-side for zero-backend demonstration of material presets, MPR slicing, and 3D volume rendering.',
        studyDate: '20261201',
        studyTime: '104500',
        accessionNumber: 'UCL-MP-042',
        institutionName: 'MicroPasts Digital Heritage Lab',
        comments:
          'Synthetic Hounsfield-calibrated volume (128x128x96). Use presets 1-6 to isolate cortical bone (720 HU), ceramic walls & mineral temper (880-1900 HU), bronze fibula (3100 HU), and organic matrix (-320 HU).',
      },
      series: {
        modality: 'CT',
        seriesDescription: 'High-Resolution Heritage Micro-CT (Synthetic)',
        seriesNumber: 1,
        bodyPartExamined: 'VESSEL',
        protocolName: 'ARCH_MULTI_MATERIAL_0.65MM',
      },
      acquisition: {
        kvp: 140,
        tubeCurrent: 180,
        exposureTime: 850,
        convolutionKernel: 'BONE_SHARP',
        filterType: 'CU_0.5MM',
      },
      scanner: {
        manufacturer: 'MicroPasts Synthetic',
        modelName: 'HeritageCT-Sim v1',
        softwareVersions: '1.0.0',
        stationName: 'LAB-MCT-01',
      },
      geometry: {
        rows,
        columns: cols,
        slicesCount: numSlices,
        pixelSpacing: [spacing[1], spacing[0]],
        sliceThickness: spacing[2],
        zSpacing: spacing[2],
        bitsAllocated: 16,
        rescaleSlope: 1,
        rescaleIntercept: 0,
        photometricInterpretation: 'MONOCHROME2',
        transferSyntaxUID: '1.2.840.10008.1.2.1',
      },
      paradata: {
        objectId: `MP-${specimen.toUpperCase()}-042`,
        institution: 'MicroPasts / Open Heritage',
        scanDate: '2026-12-01',
        description: 'Procedural multi-material archaeological CT phantom',
        licence: 'CC0 1.0 Public Domain',
      },
    },
  };
}
