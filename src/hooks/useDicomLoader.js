import { useState, useCallback, useEffect, useRef } from 'react';
import { unzipSync } from 'fflate';
import { parseDicomFrames, buildVolumeFromSlices } from '../utils/dicomParser';
import { generateSyntheticArchaeologicalVolume } from '../utils/syntheticVolume';

function isZipFile(name, buffer) {
  if (name && name.toLowerCase().endsWith('.zip')) return true;
  if (buffer && buffer.byteLength >= 4) {
    const view = new Uint8Array(buffer, 0, 4);
    return view[0] === 0x50 && view[1] === 0x4b && view[2] === 0x03 && view[3] === 0x04;
  }
  return false;
}

function shouldSkipFileName(name) {
  const base = name.split('/').pop() || '';
  if (!base || base.startsWith('.')) return true;
  if (base === 'DICOMDIR' || base === 'Thumbs.db') return true;
  const lower = base.toLowerCase();
  if (
    lower.endsWith('.json') ||
    lower.endsWith('.txt') ||
    lower.endsWith('.md') ||
    lower.endsWith('.xml') ||
    lower.endsWith('.jpg') ||
    lower.endsWith('.png')
  ) {
    return true;
  }
  return false;
}

export function useDicomLoader({ src, onLoaded, onError } = {}) {
  const [volume, setVolume] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState({ loaded: 0, total: 0, stage: '' });
  const [error, setError] = useState(null);
  const [sourceLabel, setSourceLabel] = useState('');
  const abortRef = useRef(null);
  const onLoadedRef = useRef(onLoaded);
  const onErrorRef = useRef(onError);
  onLoadedRef.current = onLoaded;
  onErrorRef.current = onError;

  const loadSynthetic = useCallback(
    (specimen = 'amphora') => {
      setError(null);
      setLoading(true);
      setProgress({ loaded: 0, total: 1, stage: 'Generating procedural CT volume...' });
      // Defer slightly so loading state paints smoothly
      setTimeout(() => {
        try {
          const vol = generateSyntheticArchaeologicalVolume(specimen);
          setVolume(vol);
          setSourceLabel('Sample: Roman Amphora (Synthetic Micro-CT)');
          setProgress({ loaded: 1, total: 1, stage: 'Ready' });
          setLoading(false);
          onLoadedRef.current?.(vol);
        } catch (err) {
          const msg = err?.message || 'Failed to generate sample volume.';
          setError(msg);
          setLoading(false);
          onErrorRef.current?.(err);
        }
      }, 20);
    },
    []
  );

  const parseBuffersToVolume = useCallback(
    async (entries, label) => {
      const slices = [];
      const errors = [];
      const total = entries.length;

      for (let i = 0; i < total; i++) {
        const { name, buffer } = entries[i];
        setProgress({
          loaded: i + 1,
          total,
          stage: `Parsing DICOM slice ${i + 1} of ${total}...`,
        });
        try {
          const frames = parseDicomFrames(buffer, name);
          slices.push(...frames);
        } catch (err) {
          errors.push(err?.message || String(err));
        }
        // Yield to UI thread every 16 slices
        if (i % 16 === 15) {
          await new Promise((r) => setTimeout(r, 0));
        }
      }

      if (slices.length === 0) {
        throw new Error(errors[0] || 'No valid DICOM slices found.');
      }

      setProgress({ loaded: total, total, stage: 'Assembling 3D volume...' });
      const vol = buildVolumeFromSlices(slices);
      setVolume(vol);
      setSourceLabel(label);
      setLoading(false);
      onLoadedRef.current?.(vol);
      return vol;
    },
    []
  );

  const loadFiles = useCallback(
    async (fileList) => {
      const files = Array.from(fileList || []).filter((f) => !shouldSkipFileName(f.name));
      if (files.length === 0) {
        const err = new Error('No DICOM or ZIP files found in selection.');
        setError(err.message);
        onError?.(err);
        return;
      }

      setError(null);
      setLoading(true);
      setProgress({ loaded: 0, total: files.length, stage: 'Reading local files...' });

      try {
        const entries = [];
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          const buffer = await file.arrayBuffer();
          if (isZipFile(file.name, buffer)) {
            setProgress({ loaded: i + 1, total: files.length, stage: `Extracting ${file.name}...` });
            const unzipped = unzipSync(new Uint8Array(buffer));
            for (const [entryName, data] of Object.entries(unzipped)) {
              if (!entryName.endsWith('/') && !shouldSkipFileName(entryName)) {
                entries.push({
                  name: entryName,
                  buffer: data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
                });
              }
            }
          } else {
            entries.push({ name: file.name, buffer });
          }
        }

        const label =
          files.length === 1
            ? files[0].name
            : `${files.length} local files (${entries.length} slices)`;
        await parseBuffersToVolume(entries, label);
      } catch (err) {
        const msg = err?.message || 'Failed to load local DICOM files.';
        setError(msg);
        setLoading(false);
        onErrorRef.current?.(err);
      }
    },
    [parseBuffersToVolume]
  );

  const loadUrl = useCallback(
    async (targetUrl) => {
      if (!targetUrl) {
        setVolume(null);
        setError(null);
        setSourceLabel('');
        return;
      }

      if (targetUrl === 'sample' || targetUrl.startsWith('synthetic://')) {
        const specimen = targetUrl.replace('synthetic://', '') || 'amphora';
        loadSynthetic(specimen);
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setError(null);
      setLoading(true);
      setProgress({ loaded: 0, total: 1, stage: 'Fetching DICOM resource...' });

      try {
        const lower = targetUrl.toLowerCase();
        if (lower.endsWith('.json')) {
          const res = await fetch(targetUrl, { signal: controller.signal });
          if (!res.ok) throw new Error(`HTTP ${res.status} fetching manifest ${targetUrl}`);
          const manifest = await res.json();
          const urls = Array.isArray(manifest) ? manifest : manifest.urls || manifest.slices || [];
          if (!urls.length) throw new Error('Manifest JSON contains no slice URLs.');

          const base = new URL(targetUrl, window.location.href);
          const entries = [];
          for (let i = 0; i < urls.length; i++) {
            const sliceUrl = new URL(urls[i], base).href;
            setProgress({
              loaded: i,
              total: urls.length,
              stage: `Downloading slice ${i + 1} of ${urls.length}...`,
            });
            const sliceRes = await fetch(sliceUrl, { signal: controller.signal });
            if (!sliceRes.ok) throw new Error(`HTTP ${sliceRes.status} fetching ${sliceUrl}`);
            entries.push({
              name: urls[i].split('/').pop() || `slice_${i}.dcm`,
              buffer: await sliceRes.arrayBuffer(),
            });
          }
          await parseBuffersToVolume(entries, targetUrl.split('/').pop() || 'DICOM Series');
        } else {
          const res = await fetch(targetUrl, { signal: controller.signal });
          if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${targetUrl}`);
          const buffer = await res.arrayBuffer();

          if (isZipFile(targetUrl, buffer)) {
            setProgress({ loaded: 1, total: 1, stage: 'Extracting ZIP archive...' });
            const unzipped = unzipSync(new Uint8Array(buffer));
            const entries = [];
            for (const [entryName, data] of Object.entries(unzipped)) {
              if (!entryName.endsWith('/') && !shouldSkipFileName(entryName)) {
                entries.push({
                  name: entryName,
                  buffer: data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
                });
              }
            }
            await parseBuffersToVolume(entries, targetUrl.split('/').pop() || 'DICOM Archive');
          } else {
            const name = targetUrl.split('/').pop() || 'slice.dcm';
            await parseBuffersToVolume([{ name, buffer }], name);
          }
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
        const msg = err?.message || `Failed to load ${targetUrl}`;
        setError(msg);
        setLoading(false);
        onErrorRef.current?.(err);
      }
    },
    [loadSynthetic, parseBuffersToVolume]
  );

  useEffect(() => {
    if (src) {
      loadUrl(src);
    } else {
      setVolume(null);
      setError(null);
      setSourceLabel('');
    }
    return () => abortRef.current?.abort();
  }, [src, loadUrl]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setVolume(null);
    setError(null);
    setLoading(false);
    setSourceLabel('');
  }, []);

  return {
    volume,
    loading,
    progress,
    error,
    sourceLabel,
    loadFiles,
    loadUrl,
    loadSynthetic,
    reset,
  };
}
