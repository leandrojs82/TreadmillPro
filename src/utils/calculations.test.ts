import { describe, expect, it } from 'vitest';
import {
  calculateSessionMetrics,
  formatPace,
  formatTimeMMSS,
  getWorkoutTotalDurationSeconds,
} from './calculations';
import type { BlockExecutionLog, WorkoutBlock } from '../types/workout';

describe('calculations', () => {
  it('sums block durations accurately including minutes and seconds', () => {
    const blocks: WorkoutBlock[] = [
      { id: '1', type: 'Aquecimento', speed: 5, durationMinutes: 5, durationSeconds: 30, incline: 1 },
      { id: '2', type: 'Corrida', speed: 10, durationMinutes: 10, durationSeconds: 15, incline: 1 },
    ];
    expect(getWorkoutTotalDurationSeconds(blocks)).toBe(15 * 60 + 45);
  });

  it('computes distance, average pace, and calories from block execution logs', () => {
    const logs: BlockExecutionLog[] = [
      {
        blockId: '1',
        type: 'Aquecimento',
        speed: 6,
        incline: 1,
        plannedSeconds: 600,
        elapsedSeconds: 600, // 10 min @ 6 km/h = 1.0 km
      },
      {
        blockId: '2',
        type: 'Corrida',
        speed: 12,
        incline: 1,
        plannedSeconds: 1200,
        elapsedSeconds: 1200, // 20 min @ 12 km/h = 4.0 km
      },
    ];

    const metrics = calculateSessionMetrics(logs);
    expect(metrics.totalElapsedSeconds).toBe(1800); // 30 min
    expect(metrics.estimatedDistanceKm).toBeCloseTo(5.0, 5);
    expect(metrics.finalDistanceKm).toBeCloseTo(5.0, 5);
    expect(metrics.averagePaceMinPerKm).toBeCloseTo(6.0, 5); // 30 min / 5 km = 6:00 min/km
    expect(metrics.estimatedCalories).toBe(Math.round(5.0 * 65 + 30 * 2)); // 325 + 60 = 385
  });

  it('recalculates pace and calories when distance is manually overridden', () => {
    const logs: BlockExecutionLog[] = [
      {
        blockId: '1',
        type: 'Corrida',
        speed: 10,
        incline: 1,
        plannedSeconds: 1800,
        elapsedSeconds: 1800, // 30 min -> 5.0 km estimated
      },
    ];

    const metrics = calculateSessionMetrics(logs, 6.0);
    expect(metrics.estimatedDistanceKm).toBeCloseTo(5.0, 5);
    expect(metrics.finalDistanceKm).toBeCloseTo(6.0, 5);
    expect(metrics.averagePaceMinPerKm).toBeCloseTo(5.0, 5); // 30 min / 6 km = 5:00 min/km
    expect(metrics.estimatedCalories).toBe(Math.round(6.0 * 65 + 30 * 2)); // 390 + 60 = 450
  });

  it('formats pace and mm:ss safely', () => {
    expect(formatPace(5.5)).toBe('5:30');
    expect(formatPace(null)).toBe('--:--');
    expect(formatTimeMMSS(65)).toBe('01:05');
  });
});
