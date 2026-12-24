import React, { useState } from 'react';
import { X, FileText, Landmark, ChevronDown, ChevronRight, Download } from 'lucide-react';
import {
  formatDicomDate,
  formatDicomTime,
  formatPersonName,
  formatNumber,
  formatPixelSpacing,
  isLongText,
} from '../utils/formatters';

function CollapsibleText({ text }) {
  const [expanded, setExpanded] = useState(false);
  if (!text) return <span className="text-slate-400 dark:text-slate-500">—</span>;

  if (!isLongText(text, 300)) {
    return <span className="break-words">{text}</span>;
  }

  return (
    <div>
      <p className="break-words leading-relaxed">
        {expanded ? text : `${text.slice(0, 300).trim()}…`}
      </p>
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="mt-1 text-[11px] font-medium text-amber-600 hover:text-amber-500 dark:text-amber-400 dark:hover:text-amber-300 focus:outline-none focus-visible:underline"
      >
        {expanded ? 'Show less' : 'Show more'}
      </button>
    </div>
  );
}

function TagGroup({ title, rows, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  const visibleRows = rows.filter((r) => r.value !== undefined && r.value !== null && r.value !== '');

  return (
    <div className="border-b border-slate-200 dark:border-slate-800 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 hover:bg-slate-100/70 dark:text-slate-400 dark:hover:bg-slate-800/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500"
      >
        <span>{title}</span>
        {open ? (
          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </button>
      {open && (
        <dl className="space-y-1.5 px-3 pb-3 pt-1 text-xs">
          {visibleRows.length === 0 ? (
            <div className="text-slate-400 dark:text-slate-500 italic">No tags recorded</div>
          ) : (
            visibleRows.map((row) => (
              <div key={row.label} className="grid grid-cols-[105px_1fr] gap-2">
                <dt className="text-slate-500 dark:text-slate-400 truncate" title={row.label}>
                  {row.label}
                </dt>
                <dd className="text-slate-800 dark:text-slate-200 font-mono text-[11px] min-w-0">
                  {row.long ? <CollapsibleText text={row.value} /> : row.value}
                </dd>
              </div>
            ))
          )}
        </dl>
      )}
    </div>
  );
}

export function MetadataPanel({ volume, onClose }) {
  const [activeTab, setActiveTab] = useState('dicom');
  const meta = volume?.metadata;

  if (!meta) return null;

  const { study = {}, series = {}, acquisition = {}, scanner = {}, geometry = {}, paradata = {} } =
    meta;

  return (
    <aside
      aria-label="DICOM Metadata and Heritage Paradata"
      className="flex w-full shrink-0 flex-col border-t border-slate-200 bg-white/95 text-slate-900 dark:border-slate-800 dark:bg-slate-900/95 dark:text-slate-100 md:h-full md:w-80 md:border-l md:border-t-0"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2 dark:border-slate-800">
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('dicom')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
              activeTab === 'dicom'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            DICOM Tags
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('paradata')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
              activeTab === 'paradata'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Landmark className="h-3.5 w-3.5" aria-hidden="true" />
            Paradata
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close metadata panel"
          className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Body */}
      <div className="dicom-scroll flex-1 overflow-y-auto">
        {activeTab === 'dicom' ? (
          <div>
            <TagGroup
              title="Study"
              rows={[
                { label: 'Specimen / ID', value: formatPersonName(study.patientName) },
                { label: 'Object ID', value: study.patientId || '—' },
                { label: 'Accession', value: study.accessionNumber || '—' },
                { label: 'Study Date', value: formatDicomDate(study.studyDate) },
                { label: 'Study Time', value: formatDicomTime(study.studyTime) },
                { label: 'Institution', value: study.institutionName || '—' },
                { label: 'Description', value: study.studyDescription, long: true },
                { label: 'Comments', value: study.comments, long: true },
              ]}
            />
            <TagGroup
              title="Series"
              rows={[
                { label: 'Modality', value: series.modality || '—' },
                { label: 'Series #', value: series.seriesNumber ?? '—' },
                { label: 'Protocol', value: series.protocolName || '—' },
                { label: 'Target / Part', value: series.bodyPartExamined || '—' },
                { label: 'Description', value: series.seriesDescription, long: true },
              ]}
            />
            <TagGroup
              title="Acquisition"
              rows={[
                { label: 'kVp', value: formatNumber(acquisition.kvp, 0, 'kV') },
                { label: 'Tube Current', value: formatNumber(acquisition.tubeCurrent, 0, 'mA') },
                { label: 'Exposure', value: formatNumber(acquisition.exposureTime, 0, 'ms') },
                { label: 'Kernel', value: acquisition.convolutionKernel || '—' },
                { label: 'Filter', value: acquisition.filterType || '—' },
              ]}
            />
            <TagGroup
              title="Pixel Geometry"
              rows={[
                {
                  label: 'Dimensions',
                  value: `${geometry.columns} × ${geometry.rows} × ${geometry.slicesCount || 1}`,
                },
                { label: 'Voxel Spacing', value: formatPixelSpacing(volume.spacing) },
                { label: 'Slice Thick.', value: formatNumber(geometry.sliceThickness, 3, 'mm') },
                { label: 'Bits Alloc.', value: geometry.bitsAllocated ? `${geometry.bitsAllocated}-bit` : '—' },
                {
                  label: 'Intensity Range',
                  value: `${Math.round(volume.min)} to ${Math.round(volume.max)} HU`,
                },
              ]}
            />
            <TagGroup
              title="Scanner"
              defaultOpen={false}
              rows={[
                { label: 'Manufacturer', value: scanner.manufacturer || '—' },
                { label: 'Model', value: scanner.modelName || '—' },
                { label: 'Station', value: scanner.stationName || '—' },
                { label: 'Software', value: scanner.softwareVersions || '—' },
                { label: 'Transfer Syntax', value: geometry.transferSyntaxUID || '—' },
              ]}
            />
          </div>
        ) : (
          <div className="space-y-4 p-3 text-xs">
            <div className="rounded-lg border border-indigo-500/20 bg-[#eef2ff] p-3 text-slate-700 dark:bg-indigo-500/10 dark:text-slate-300">
              <p className="font-semibold text-[#4338ca] dark:text-indigo-300">
                Heritage Paradata Record
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                Contextual provenance, museum accessioning, and scan calibration metadata for
                archival citation and reproducibility.
              </p>
            </div>

            <dl className="space-y-2.5">
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Object / Accession ID
                </dt>
                <dd className="mt-0.5 font-mono text-slate-800 dark:text-slate-200">
                  {paradata.objectId || study.accessionNumber || 'Unassigned'}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Repository / Institution
                </dt>
                <dd className="mt-0.5 text-slate-800 dark:text-slate-200">
                  {paradata.institution || study.institutionName || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Scan Date
                </dt>
                <dd className="mt-0.5 font-mono text-slate-800 dark:text-slate-200">
                  {formatDicomDate(paradata.scanDate || study.studyDate)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Licence
                </dt>
                <dd className="mt-0.5 inline-block rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {paradata.licence || 'Not specified'}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Notes
                </dt>
                <dd className="mt-0.5 text-slate-700 dark:text-slate-300">
                  <CollapsibleText text={paradata.description} />
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => {
                const objId = paradata.objectId || study.accessionNumber || 'unassigned';
                const linkedArt = {
                  '@context': 'https://linked.art/ns/v1/linked-art.json',
                  id: `urn:micropasts:ct:${objId}`,
                  type: 'DigitalObject',
                  _label: study.studyDescription || objId,
                  classified_as: [
                    {
                      id: 'http://vocab.getty.edu/aat/300264383',
                      type: 'Type',
                      _label: 'Computed Tomography (CT) Dataset',
                    },
                  ],
                  created_by: {
                    type: 'Creation',
                    timespan: {
                      type: 'TimeSpan',
                      begin_of_the_begin: formatDicomDate(paradata.scanDate || study.studyDate),
                    },
                    carried_out_by: [
                      {
                        type: 'Group',
                        _label: paradata.institution || study.institutionName || 'Unknown Institution',
                      },
                    ],
                  },
                  digitally_shows: {
                    type: 'VisualItem',
                    represents: {
                      type: 'HumanMadeObject',
                      _label: formatPersonName(study.patientName),
                      identified_by: [
                        { type: 'Identifier', content: objId },
                      ],
                    },
                  },
                  dimension: [
                    {
                      type: 'Dimension',
                      _label: 'Voxel Dimensions',
                      value: `${volume.dimensions.join('x')}`,
                      unit: { type: 'MeasurementUnit', _label: 'voxels' },
                    },
                    {
                      type: 'Dimension',
                      _label: 'Voxel Spacing (mm)',
                      value: volume.spacing.map((s) => Number(s).toFixed(4)).join('x'),
                      unit: { type: 'MeasurementUnit', _label: 'millimeters' },
                    },
                  ],
                };
                const blob = new Blob([JSON.stringify(linkedArt, null, 2)], {
                  type: 'application/ld+json',
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${String(objId).toLowerCase().replace(/[^a-z0-9_-]+/g, '-')}-linked-art.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(() => URL.revokeObjectURL(url), 1000);
              }}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <Download className="h-3.5 w-3.5 text-[#4338ca] dark:text-indigo-400" aria-hidden="true" />
              Export Linked Art JSON-LD
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
