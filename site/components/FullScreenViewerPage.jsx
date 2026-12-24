import React from 'react';

export function FullScreenViewerPage({ siteDark = true }) {
  return (
    <div className="min-h-[calc(100vh-3.5rem)] md:h-[calc(100vh-3.5rem)] w-full bg-[#f8fafc] p-2 dark:bg-[#020617]">
      <micropasts-dicom-viewer
        src="synthetic://amphora"
        theme={siteDark ? 'dark' : 'light'}
        layout="mpr-3d"
        preset="ceramic"
        show-metadata="false"
        className="block w-full md:h-full"
      />
    </div>
  );
}
