import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

const SHADOW_DOM_EXAMPLE = `<!-- Encapsulated Shadow DOM Web Component -->
<script type="module">
  import '@micropasts/dicom-viewer';

  const viewer = document.querySelector('micropasts-dicom-viewer');
  viewer.addEventListener('dicom-loaded', (e) => {
    console.log('Loaded CT volume:', e.detail.dimensions);
  });
</script>

<micropasts-dicom-viewer
  src="synthetic://amphora"
  theme="dark"
  layout="mpr-3d"
  preset="ceramic"
  show-metadata="false"
  style="display: block; height: 640px;"
></micropasts-dicom-viewer>`;

const REACT_EXAMPLE = `import React from 'react';
import { DicomViewer } from '@micropasts/dicom-viewer';

export function ArtifactInspector() {
  return (
    <div style={{ height: '640px', width: '100%' }}>
      <DicomViewer
        src="/scans/amphora-series.zip"
        theme="dark"
        layout="mpr-3d"
        preset="ceramic"
        showMetadata={true}
        onDicomLoaded={(info) => console.log('Volume ready:', info)}
        onPresetChange={(p) => console.log('Preset:', p)}
      />
    </div>
  );
}`;

function CodeBlock({ title, code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
        <span className="text-xs font-semibold text-slate-300">{title}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-300">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function CodeExamples() {
  return (
    <section id="examples" className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-100">Integration Examples</h2>
        <p className="mt-1 text-sm text-slate-400">
          Drop into any static HTML page with Shadow DOM style isolation, or import the React
          component directly.
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <CodeBlock title="Shadow DOM Web Component (HTML)" code={SHADOW_DOM_EXAMPLE} />
        <CodeBlock title="React JSX Component" code={REACT_EXAMPLE} />
      </div>
    </section>
  );
}
