import { useState } from 'react';
import { Award, CheckCircle2, Clock, Flame, Gauge, RotateCcw, Save } from 'lucide-react';
import type { CompletedWorkoutSession, WorkoutHistoryEntry } from '../types/workout';
import {
  calculateSessionMetrics,
  formatDistance,
  formatDurationHuman,
  formatPace,
  formatTimeMMSS,
} from '../utils/calculations';

interface WorkoutSummaryProps {
  session: CompletedWorkoutSession;
  onSaveToHistory: (entry: WorkoutHistoryEntry) => void;
  onDiscard: () => void;
}

export function WorkoutSummary({ session, onSaveToHistory, onDiscard }: WorkoutSummaryProps) {
  const baseMetrics = calculateSessionMetrics(session.blockLogs);
  const [distanceInput, setDistanceInput] = useState<string>(
    baseMetrics.estimatedDistanceKm.toFixed(2)
  );

  const parsedDistance = Number(distanceInput.replace(',', '.'));
  const hasValidInput = Number.isFinite(parsedDistance) && parsedDistance >= 0;
  const isOverridden =
    hasValidInput && Math.abs(parsedDistance - baseMetrics.estimatedDistanceKm) > 0.005;

  const liveMetrics = calculateSessionMetrics(
    session.blockLogs,
    hasValidInput ? parsedDistance : null
  );

  const completedBlocksCount = session.blockLogs.filter((b) => b.elapsedSeconds > 0).length;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasValidInput) return;

    const entry: WorkoutHistoryEntry = {
      id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      workoutId: session.workoutId,
      workoutTitle: session.workoutTitle,
      completedAt: session.completedAt,
      totalElapsedSeconds: liveMetrics.totalElapsedSeconds,
      estimatedDistanceKm: Number(baseMetrics.estimatedDistanceKm.toFixed(3)),
      finalDistanceKm: Number(liveMetrics.finalDistanceKm.toFixed(3)),
      isDistanceOverridden: isOverridden,
      averagePaceMinPerKm: liveMetrics.averagePaceMinPerKm,
      estimatedCalories: liveMetrics.estimatedCalories,
      completedBlocksCount,
      totalBlocksCount: session.totalBlocksCount,
    };

    onSaveToHistory(entry);
  };

  return (
    <section aria-labelledby="summary-heading" style={{ maxWidth: '760px', margin: '0 auto' }}>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '14px',
              display: 'grid',
              placeItems: 'center',
              background: 'rgba(16, 185, 129, 0.16)',
              border: '1px solid rgba(16, 185, 129, 0.4)',
              color: '#34d399',
              flexShrink: 0,
            }}
          >
            <Award size={26} />
          </div>
          <div>
            <h1 id="summary-heading" className="section-title" style={{ fontSize: '1.35rem' }}>
              Treino Concluído!
            </h1>
            <p className="section-subtitle">
              {session.workoutTitle} · {completedBlocksCount} de {session.totalBlocksCount} blocos
              executados
            </p>
          </div>
        </div>

        {/* Calculated Metrics */}
        <div className="summary-grid">
          <div className="summary-stat-card">
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
              <Clock size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
              TEMPO TOTAL
            </span>
            <span className="summary-stat-value tabular-nums">
              {formatTimeMMSS(liveMetrics.totalElapsedSeconds)}
            </span>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              {formatDurationHuman(liveMetrics.totalElapsedSeconds)}
            </span>
          </div>

          <div className="summary-stat-card">
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
              <Gauge size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
              DISTÂNCIA
            </span>
            <span className="summary-stat-value tabular-nums" data-testid="summary-distance">
              {formatDistance(liveMetrics.finalDistanceKm)} km
            </span>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              {isOverridden
                ? `Est. inicial: ${formatDistance(baseMetrics.estimatedDistanceKm)} km`
                : 'Estimada pelas fases'}
            </span>
          </div>

          <div className="summary-stat-card">
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
              PACE MÉDIO
            </span>
            <span className="summary-stat-value tabular-nums" data-testid="summary-pace">
              {formatPace(liveMetrics.averagePaceMinPerKm)}
            </span>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>min/km</span>
          </div>

          <div className="summary-stat-card">
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
              <Flame size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
              CALORIAS EST.
            </span>
            <span className="summary-stat-value tabular-nums" data-testid="summary-calories">
              {liveMetrics.estimatedCalories}
            </span>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>kcal aproximadas</span>
          </div>
        </div>

        {/* RF-4.2 Manual Distance Override */}
        <form
          onSubmit={handleSave}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            padding: '16px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-input)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '8px',
            }}
          >
            <label className="field-label" style={{ flex: '1 1 240px' }}>
              Ajustar Distância Final do Painel da Esteira (km)
              <input
                type="number"
                className="input tabular-nums"
                min={0}
                max={200}
                step={0.01}
                value={distanceInput}
                onChange={(e) => setDistanceInput(e.target.value)}
                aria-label="Distância final em km"
              />
            </label>

            {isOverridden && (
              <button
                type="button"
                className="btn btn-sm"
                style={{ alignSelf: 'flex-end' }}
                onClick={() => setDistanceInput(baseMetrics.estimatedDistanceKm.toFixed(2))}
              >
                <RotateCcw size={14} />
                Restaurar Estimada
              </button>
            )}
          </div>

          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            <CheckCircle2
              size={14}
              color="#10b981"
              style={{ verticalAlign: 'middle', marginRight: '6px' }}
            />
            Ao alterar a distância para o valor exato exibido na esteira, o pace médio e as
            calorias são recalculados automaticamente.
          </p>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '10px',
              flexWrap: 'wrap',
              marginTop: '6px',
            }}
          >
            <button type="button" className="btn" onClick={onDiscard}>
              Descartar
            </button>
            <button type="submit" className="btn btn-primary" disabled={!hasValidInput}>
              <Save size={18} />
              Salvar no Histórico
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
