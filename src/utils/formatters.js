/**
 * Safe metadata & unit formatting utilities for DICOM tags and heritage paradata.
 */

export function formatDicomDate(raw) {
  if (!raw || typeof raw !== 'string') return '—';
  const clean = raw.trim();
  if (/^\d{8}$/.test(clean)) {
    return `${clean.slice(0, 4)}-${clean.slice(4, 6)}-${clean.slice(6, 8)}`;
  }
  return clean;
}

export function formatDicomTime(raw) {
  if (!raw || typeof raw !== 'string') return '—';
  const clean = raw.trim().split('.')[0];
  if (/^\d{6}$/.test(clean)) {
    return `${clean.slice(0, 2)}:${clean.slice(2, 4)}:${clean.slice(4, 6)}`;
  }
  return raw.trim();
}

export function formatPersonName(raw) {
  if (!raw || typeof raw !== 'string') return '—';
  const parts = raw.split('^').map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) return '—';
  if (parts.length === 1) return parts[0];
  return `${parts.slice(1).join(' ')} ${parts[0]}`.trim();
}

export function formatNumber(val, decimals = 1, unit = '') {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return '—';
  const formatted = Number(val).toFixed(decimals);
  return unit ? `${formatted} ${unit}` : formatted;
}

export function formatPixelSpacing(spacing) {
  if (!Array.isArray(spacing) || spacing.length < 2) return '—';
  const [x, y, z] = spacing;
  const xy = `${Number(x).toFixed(3)} × ${Number(y).toFixed(3)} mm`;
  if (z !== undefined && Number.isFinite(Number(z))) {
    return `${xy} (Z: ${Number(z).toFixed(3)} mm)`;
  }
  return xy;
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / Math.pow(1024, idx);
  return `${value.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}

export function isLongText(text, threshold = 300) {
  return typeof text === 'string' && text.length > threshold;
}
