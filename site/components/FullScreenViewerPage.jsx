import React from 'react';

export function FullScreenViewerPage() {
  return (
    <div className="min-h-[calc(100vh-3rem)] md:h-[calc(100vh-3rem)] w-full bg-slate-950 p-2">
      <micropasts-dicom-viewer
        src="synthetic://amphora"
        theme="dark"
        layout="mpr-3d"
        preset="ceramic"
        show-metadata="false"
        className="block w-full md:h-full"
      />
    </div>
  );
}
