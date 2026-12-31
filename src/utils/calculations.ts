import type { BlockExecutionLog, PhaseType, WorkoutBlock } from '../types/workout';

export function getBlockDurationSeconds(block: Pick<WorkoutBlock, 'durationMinutes' | 'durationSeconds'>): number {
  const mins = Math.max(0, Math.floor(block.durationMinutes || 0));
  const secs = Math.max(0, Math.min(59, Math.floor(block.durationSeconds || 0)));
  return mins * 60 + secs;
}

export function getWorkoutTotalDurationSeconds(blocks: WorkoutBlock[]): number {
  return blocks.reduce((acc, block) => acc + getBlockDurationSeconds(block), 0);
}

export function getWorkoutEstimatedDistanceKm(blocks: WorkoutBlock[]): number {
  return blocks.reduce((acc, block) => {
    const hours = getBlockDurationSeconds(block) / 3600;
    return acc + Math.max(0, block.speed) * hours;
  }, 0);
}

export function calculateSessionMetrics(
  blockLogs: BlockExecutionLog[],
  overrideDistanceKm?: number | null
): {
  totalElapsedSeconds: number;
  estimatedDistanceKm: number;
  finalDistanceKm: number;
  averagePaceMinPerKm: number | null;
  estimatedCalories: number;
} {
  const totalElapsedSeconds = blockLogs.reduce(
    (acc, log) => acc + Math.max(0, log.elapsedSeconds),
    0
  );

  const estimatedDistanceKm = blockLogs.reduce((acc, log) => {
    const hours = Math.max(0, log.elapsedSeconds) / 3600;
    return acc + Math.max(0, log.speed) * hours;
  }, 0);

  const hasValidOverride =
    overrideDistanceKm !== undefined &&
    overrideDistanceKm !== null &&
    Number.isFinite(overrideDistanceKm) &&
    overrideDistanceKm >= 0;

  const finalDistanceKm = hasValidOverride ? overrideDistanceKm : estimatedDistanceKm;
  const totalMinutes = totalElapsedSeconds / 60;

  const averagePaceMinPerKm =
    finalDistanceKm > 0 && totalMinutes > 0 ? totalMinutes / finalDistanceKm : null;

  const estimatedCalories = Math.round(finalDistanceKm * 65 + totalMinutes * 2);

  return {
    totalElapsedSeconds,
    estimatedDistanceKm,
    finalDistanceKm,
    averagePaceMinPerKm,
    estimatedCalories,
  };
}

export function formatTimeMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDurationHuman(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;

  if (hours > 0) {
    return `${hours}h ${String(mins).padStart(2, '0')}m`;
  }
  if (secs === 0) {
    return `${mins} min`;
  }
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

export function formatPace(paceMinPerKm: number | null): string {
  if (paceMinPerKm === null || !Number.isFinite(paceMinPerKm) || paceMinPerKm <= 0) {
    return '--:--';
  }
  const totalSeconds = Math.round(paceMinPerKm * 60);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function formatSpeed(speed: number): string {
  return speed.toFixed(1).replace('.', ',');
}

export function formatDistance(km: number): string {
  return km.toFixed(2).replace('.', ',');
}

export interface PhaseTheme {
  label: string;
  accentHex: string;
  badgeClass: string;
  borderClass: string;
  surfaceClass: string;
  barClass: string;
  textClass: string;
}

export const PHASE_THEMES: Record<PhaseType, PhaseTheme> = {
  Aquecimento: {
    label: 'Aquecimento',
    accentHex: '#22d3ee',
    badgeClass: 'phase-badge-warmup',
    borderClass: 'phase-border-warmup',
    surfaceClass: 'phase-surface-warmup',
    barClass: 'phase-bar-warmup',
    textClass: 'phase-text-warmup',
  },
  Corrida: {
    label: 'Corrida',
    accentHex: '#10b981',
    badgeClass: 'phase-badge-run',
    borderClass: 'phase-border-run',
    surfaceClass: 'phase-surface-run',
    barClass: 'phase-bar-run',
    textClass: 'phase-text-run',
  },
  Tiro: {
    label: 'Tiro',
    accentHex: '#f97316',
    badgeClass: 'phase-badge-sprint',
    borderClass: 'phase-border-sprint',
    surfaceClass: 'phase-surface-sprint',
    barClass: 'phase-bar-sprint',
    textClass: 'phase-text-sprint',
  },
  Desaquecimento: {
    label: 'Desaquecimento',
    accentHex: '#818cf8',
    badgeClass: 'phase-badge-cooldown',
    borderClass: 'phase-border-cooldown',
    surfaceClass: 'phase-surface-cooldown',
    barClass: 'phase-bar-cooldown',
    textClass: 'phase-text-cooldown',
  },
};

const CUSTOM_PHASE_THEME: PhaseTheme = {
  label: 'Personalizada',
  accentHex: '#a78bfa',
  badgeClass: 'phase-badge-custom',
  borderClass: 'phase-border-custom',
  surfaceClass: 'phase-surface-custom',
  barClass: 'phase-bar-custom',
  textClass: 'phase-text-custom',
};

export function getPhaseTheme(type: string): PhaseTheme {
  return Object.prototype.hasOwnProperty.call(PHASE_THEMES, type)
    ? PHASE_THEMES[type as PhaseType]
    : CUSTOM_PHASE_THEME;
}
