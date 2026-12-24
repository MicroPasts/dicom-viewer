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
    <div className="overflow-hidden border border-[#e2e8f0] bg-white dark:border-[#1e293b] dark:bg-[#0f172a]">
      <div className="flex items-center justify-between border-b border-[#e2e8f0] bg-[#f8fafc] px-4 py-2.5 dark:border-[#1e293b] dark:bg-[#020617]/60">
        <span className="text-xs font-semibold text-[#0f172a] dark:text-[#f1f5f9]">{title}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#e2e8f0] bg-white px-2.5 py-1 text-xs font-medium text-[#475569] hover:text-[#4338ca] dark:border-[#1e293b] dark:bg-[#1e293b] dark:text-[#cbd5e1] dark:hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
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
      <pre className="overflow-x-auto bg-[#f1f5f9]/70 p-4 font-mono text-xs leading-relaxed text-[#0f172a] dark:bg-[#020617]/70 dark:text-[#cbd5e1]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function CodeExamples() {
  return (
    <section id="examples" className="space-y-6">
      <div>
        <div className="flex items-center gap-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#4338ca] dark:text-[#a5b4fc]">
          <span className="h-px w-6 bg-[#4338ca] dark:bg-[#a5b4fc]" aria-hidden="true" />
          <span>Integration</span>
        </div>
        <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0f172a] dark:text-[#f1f5f9]">
          Integration Examples
        </h2>
        <p className="mt-1 text-sm text-[#475569] dark:text-[#cbd5e1]">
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
