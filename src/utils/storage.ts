import { PRESET_WORKOUTS } from '../data/presets';
import type { CompletedWorkoutSession, CustomPhase, WorkoutHistoryEntry, WorkoutTemplate } from '../types/workout';
import type { ActiveWorkoutState } from './workoutProgress';

const WORKOUTS_STORAGE_KEY = 'treadmillpro.workouts.v1';
const HISTORY_STORAGE_KEY = 'treadmillpro.history.v1';
const SOUND_PREF_STORAGE_KEY = 'treadmillpro.soundEnabled.v1';
const ACTIVE_WORKOUT_STORAGE_KEY = 'treadmillpro.activeWorkout.v1';
const PENDING_SESSION_STORAGE_KEY = 'treadmillpro.pendingSession.v1';
const CUSTOM_PHASES_STORAGE_KEY = 'treadmillpro.customPhases.v1';

export function loadCustomPhases(): CustomPhase[] {
  try {
    const raw = localStorage.getItem(CUSTOM_PHASES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is CustomPhase =>
      typeof item?.id === 'string' && typeof item?.name === 'string' && item.name.trim().length > 0
    );
  } catch {
    return [];
  }
}

export function saveCustomPhases(phases: CustomPhase[]): void {
  try { localStorage.setItem(CUSTOM_PHASES_STORAGE_KEY, JSON.stringify(phases)); } catch { /* Ignore storage errors */ }
}

export function loadActiveWorkout(): ActiveWorkoutState | null {
  try {
    const raw = localStorage.getItem(ACTIVE_WORKOUT_STORAGE_KEY);
    if (!raw) return null;
    const state: ActiveWorkoutState = JSON.parse(raw);
    if (!state?.workout?.blocks?.length || !Array.isArray(state.elapsedPerBlock) ||
      !Number.isInteger(state.currentIndex) || state.currentIndex < 0 ||
      state.currentIndex >= state.workout.blocks.length ||
      !Number.isFinite(state.anchorMs) || typeof state.isRunning !== 'boolean') return null;
    return state;
  } catch {
    return null;
  }
}

export function saveActiveWorkout(state: ActiveWorkoutState): void {
  try { localStorage.setItem(ACTIVE_WORKOUT_STORAGE_KEY, JSON.stringify(state)); } catch { /* Ignore storage errors */ }
}

export function clearActiveWorkout(): void {
  try { localStorage.removeItem(ACTIVE_WORKOUT_STORAGE_KEY); } catch { /* Ignore storage errors */ }
}

export function loadPendingSession(): CompletedWorkoutSession | null {
  try {
    const raw = localStorage.getItem(PENDING_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const session: CompletedWorkoutSession = JSON.parse(raw);
    return session?.workoutId && Array.isArray(session.blockLogs) ? session : null;
  } catch {
    return null;
  }
}

export function savePendingSession(session: CompletedWorkoutSession): void {
  try { localStorage.setItem(PENDING_SESSION_STORAGE_KEY, JSON.stringify(session)); } catch { /* Ignore storage errors */ }
}

export function clearPendingSession(): void {
  try { localStorage.removeItem(PENDING_SESSION_STORAGE_KEY); } catch { /* Ignore storage errors */ }
}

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
