import type { WorkoutBlock } from '../types/workout';
import { getBlockDurationSeconds, getPhaseTheme } from '../utils/calculations';

interface PhaseChartProps {
  blocks: WorkoutBlock[];
  activeIndex?: number;
}

export function PhaseChart({ blocks, activeIndex }: PhaseChartProps) {
  const totalSeconds = blocks.reduce((sum, b) => sum + getBlockDurationSeconds(b), 0);
  if (blocks.length === 0 || totalSeconds === 0) {
    return <div className="phase-chart" aria-hidden="true" />;
  }

  const maxSpeed = Math.max(...blocks.map((b) => b.speed), 10);

  return (
    <div className="phase-chart" aria-label="Linha do tempo das fases do treino">
      {blocks.map((block, index) => {
        const secs = getBlockDurationSeconds(block);
        const widthPct = Math.max((secs / totalSeconds) * 100, 3);
        const heightPct = Math.max(38, Math.min(100, Math.round((block.speed / maxSpeed) * 100)));
        const theme = getPhaseTheme(block.type);
        const isDone = activeIndex !== undefined && index < activeIndex;
        const isCurrent = activeIndex === index;

        return (
          <div
            key={block.id}
            className={`phase-chart-seg ${theme.barClass}`}
            style={{
              width: `${widthPct}%`,
              height: `${heightPct}%`,
              opacity: isDone ? 0.35 : isCurrent ? 1 : activeIndex !== undefined ? 0.72 : 0.9,
              outline: isCurrent ? '2px solid #ffffff' : undefined,
            }}
            title={`${block.type}: ${block.speed.toFixed(1)} km/h · ${block.incline}% inclinação`}
          />
        );
      })}
    </div>
  );
}
