import { useState, useCallback, useEffect, useRef } from 'react';
import { getPresetWindowLevel, resolvePreset } from '../utils/presets';

export function useWindowLevel({ initialPreset = 'bone', volume, onPresetChange } = {}) {
  const [activePreset, setActivePreset] = useState(() => resolvePreset(initialPreset).id);
  const [ww, setWW] = useState(() => resolvePreset(initialPreset).ww ?? 1800);
  const [wl, setWL] = useState(() => resolvePreset(initialPreset).wl ?? 400);
  const [inverted, setInverted] = useState(false);

  const onPresetChangeRef = useRef(onPresetChange);
  onPresetChangeRef.current = onPresetChange;

  const applyPreset = useCallback(
    (presetId, volOverride = volume) => {
      const { ww: nextWW, wl: nextWL, preset } = getPresetWindowLevel(presetId, volOverride);
      setActivePreset(preset.id);
      setWW(nextWW);
      setWL(nextWL);
      onPresetChangeRef.current?.({ preset: preset.id, label: preset.label, ww: nextWW, wl: nextWL });
    },
    [volume]
  );

  // Sync when initialPreset prop/attribute changes externally
  useEffect(() => {
    if (initialPreset) {
      applyPreset(initialPreset, volume);
    }
  }, [initialPreset]); // eslint-disable-line react-hooks/exhaustive-deps

  // Re-evaluate 'full' preset when a new volume arrives
  useEffect(() => {
    if (volume && activePreset === 'full') {
      const { ww: nextWW, wl: nextWL } = getPresetWindowLevel('full', volume);
      setWW(nextWW);
      setWL(nextWL);
    }
  }, [volume, activePreset]);

  const setWindowLevel = useCallback((nextWW, nextWL) => {
    setActivePreset('custom');
    setWW(Math.max(1, Math.round(nextWW)));
    setWL(Math.round(nextWL));
  }, []);

  const adjustWindowLevel = useCallback((deltaWW, deltaWL) => {
    setActivePreset('custom');
    setWW((prev) => Math.max(1, Math.round(prev + deltaWW)));
    setWL((prev) => Math.round(prev + deltaWL));
  }, []);

  const toggleInvert = useCallback(() => {
    setInverted((prev) => !prev);
  }, []);

  const resetWindowLevel = useCallback(() => {
    setInverted(false);
    applyPreset(activePreset === 'custom' ? initialPreset || 'bone' : activePreset, volume);
  }, [activePreset, applyPreset, initialPreset, volume]);

  return {
    ww,
    wl,
    activePreset,
    inverted,
    applyPreset,
    setWindowLevel,
    adjustWindowLevel,
    toggleInvert,
    resetWindowLevel,
  };
}
