export type PhaseType = 'Aquecimento' | 'Corrida' | 'Tiro' | 'Desaquecimento';

export const PHASE_TYPES: PhaseType[] = [
  'Aquecimento',
  'Corrida',
  'Tiro',
  'Desaquecimento',
];

export interface CustomPhase {
  id: string;
  name: string;
}

export interface WorkoutBlock {
  id: string;
  type: string;
  speed: number;
  durationMinutes: number;
  durationSeconds: number;
  incline: number;
}

export interface WorkoutTemplate {
  id: string;
  title: string;
  maxDurationMinutes: number;
  blocks: WorkoutBlock[];
}

export interface BlockExecutionLog {
  blockId: string;
  type: string;
  speed: number;
  incline: number;
  plannedSeconds: number;
  elapsedSeconds: number;
}

export interface CompletedWorkoutSession {
  workoutId: string;
  workoutTitle: string;
  completedAt: string;
  blockLogs: BlockExecutionLog[];
  totalBlocksCount: number;
}

export interface WorkoutHistoryEntry {
  id: string;
  workoutId: string;
  workoutTitle: string;
  completedAt: string;
  totalElapsedSeconds: number;
  estimatedDistanceKm: number;
  finalDistanceKm: number;
  isDistanceOverridden: boolean;
  averagePaceMinPerKm: number | null;
  estimatedCalories: number;
  completedBlocksCount: number;
  totalBlocksCount: number;
}

export type AppView = 'workouts' | 'builder' | 'player' | 'summary' | 'history';
