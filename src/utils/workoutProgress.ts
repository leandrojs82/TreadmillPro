import type { WorkoutBlock, WorkoutTemplate } from '../types/workout';
import { getBlockDurationSeconds } from './calculations';

export interface ActiveWorkoutState {
  workout: WorkoutTemplate;
  elapsedPerBlock: number[];
  currentIndex: number;
  isRunning: boolean;
  anchorMs: number;
}

export function getWorkoutProgress(state: ActiveWorkoutState, nowMs: number) {
  const blocks: WorkoutBlock[] = state.workout.blocks;
  const counts = blocks.map((block, index) =>
    Math.min(getBlockDurationSeconds(block), Math.max(0, Math.floor(state.elapsedPerBlock[index] ?? 0)))
  );
  let seconds = state.isRunning ? Math.max(0, Math.floor((nowMs - state.anchorMs) / 1000)) : 0;
  let currentIndex = state.currentIndex;

  while (currentIndex < blocks.length) {
    const duration = getBlockDurationSeconds(blocks[currentIndex]);
    const available = Math.max(0, duration - counts[currentIndex]);
    const consumed = Math.min(available, seconds);
    counts[currentIndex] += consumed;
    seconds -= consumed;
    if (counts[currentIndex] < duration) break;
    currentIndex++;
  }

  const complete = currentIndex >= blocks.length;
  return {
    counts,
    currentIndex: complete ? Math.max(0, blocks.length - 1) : currentIndex,
    remainingSeconds: complete ? 0 : getBlockDurationSeconds(blocks[currentIndex]) - counts[currentIndex],
    complete,
  };
}
