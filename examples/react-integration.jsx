import React, { useState } from 'react';
import { DicomViewer } from '@micropasts/dicom-viewer';

export default function ReactIntegrationExample() {
  const [preset, setPreset] = useState('bone');
  const [layout, setLayout] = useState('mpr-3d');

  return (
    <div style={{ padding: '1.5rem', background: '#020617', minHeight: '100vh', color: '#f8fafc' }}>
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.125rem' }}>React DICOM Viewer Integration</h1>
        <select value={preset} onChange={(e) => setPreset(e.target.value)}>
          <option value="bone">Bone / Osteology</option>
          <option value="ceramic">Ceramic / Terracotta</option>
          <option value="metal">Metal / Bronze / Iron</option>
          <option value="soft-tissue">Organic / Mummy</option>
          <option value="geological">Geological / Core</option>
          <option value="full">Full Range</option>
        </select>
        <select value={layout} onChange={(e) => setLayout(e.target.value)}>
          <option value="single">Single</option>
          <option value="mpr">MPR</option>
          <option value="mpr-3d">MPR + 3D</option>
        </select>
      </div>

      <div style={{ height: '640px', width: '100%' }}>
        <DicomViewer
          src="synthetic://amphora"
          theme="dark"
          layout={layout}
          preset={preset}
          showMetadata={false}
          onDicomLoaded={(detail) => console.log('Loaded:', detail)}
          onSliceChange={(detail) => console.log('Slice:', detail)}
          onPresetChange={(detail) => console.log('Preset:', detail)}
          onDicomError={(detail) => console.error('Error:', detail)}
        />
      </div>
    </div>
  );
}
