import { PRESET_WORKOUTS } from '../data/presets';
import type { WorkoutHistoryEntry, WorkoutTemplate } from '../types/workout';

const WORKOUTS_STORAGE_KEY = 'treadmillpro.workouts.v1';
const HISTORY_STORAGE_KEY = 'treadmillpro.history.v1';
const SOUND_PREF_STORAGE_KEY = 'treadmillpro.soundEnabled.v1';

function clonePresets(): WorkoutTemplate[] {
  return PRESET_WORKOUTS.map((workout) => ({
    ...workout,
    blocks: workout.blocks.map((block) => ({ ...block })),
  }));
}

export function loadWorkouts(): WorkoutTemplate[] {
  try {
    const raw = localStorage.getItem(WORKOUTS_STORAGE_KEY);
    if (!raw) {
      const defaults = clonePresets();
      saveWorkouts(defaults);
      return defaults;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return clonePresets();
    }
    return parsed as WorkoutTemplate[];
  } catch {
    return clonePresets();
  }
}

export function saveWorkouts(workouts: WorkoutTemplate[]): void {
  try {
    localStorage.setItem(WORKOUTS_STORAGE_KEY, JSON.stringify(workouts));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetWorkoutsToPresets(): WorkoutTemplate[] {
  const defaults = clonePresets();
  saveWorkouts(defaults);
  return defaults;
}

export function loadHistory(): WorkoutHistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as WorkoutHistoryEntry[];
  } catch {
    return [];
  }
}

export function saveHistory(history: WorkoutHistoryEntry[]): void {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSoundEnabled(): boolean {
  try {
    const raw = localStorage.getItem(SOUND_PREF_STORAGE_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function saveSoundEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(SOUND_PREF_STORAGE_KEY, String(enabled));
  } catch {
    // Ignore
  }
}
