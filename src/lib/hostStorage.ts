import type { PartyGameId, RoomSettings } from '../../shared/types';

export interface SavedHostPreset {
  id: string;
  name: string;
  activeGame: PartyGameId;
  settings: Partial<RoomSettings>;
  createdAt: number;
}

const PRESETS_STORAGE_KEY = 'barakquiz_host_presets_v1';

export function loadHostPresets(): SavedHostPreset[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PRESETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedHostPreset =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as SavedHostPreset).id === 'string' &&
        typeof (item as SavedHostPreset).name === 'string' &&
        typeof (item as SavedHostPreset).settings === 'object'
    );
  } catch {
    return [];
  }
}

export function saveHostPresetsList(presets: SavedHostPreset[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(presets.slice(0, 12)));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function addHostPreset(
  name: string,
  activeGame: PartyGameId,
  settings: RoomSettings
): SavedHostPreset[] {
  const cleanName = name.trim().slice(0, 32);
  if (!cleanName) return loadHostPresets();
  const next: SavedHostPreset = {
    id: `preset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    activeGame,
    settings: { ...settings },
    createdAt: Date.now(),
  };
  const updated = [next, ...loadHostPresets().filter((p) => p.name.toLowerCase() !== cleanName.toLowerCase())].slice(0, 12);
  saveHostPresetsList(updated);
  return updated;
}

export function deleteHostPreset(presetId: string): SavedHostPreset[] {
  const updated = loadHostPresets().filter((p) => p.id !== presetId);
  saveHostPresetsList(updated);
  return updated;
}
