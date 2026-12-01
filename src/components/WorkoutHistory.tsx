import { useState } from 'react';
import { Calendar, Clock, Flame, Gauge, History as HistoryIcon, Trash2 } from 'lucide-react';
import type { WorkoutHistoryEntry } from '../types/workout';
import {
  formatDistance,
  formatDurationHuman,
  formatPace,
  formatTimeMMSS,
} from '../utils/calculations';

interface WorkoutHistoryProps {
  entries: WorkoutHistoryEntry[];
  onDeleteEntry: (entryId: string) => void;
  onClearHistory: () => void;
  onGoToWorkouts: () => void;
}

function formatDateTimePtBR(iso: string): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function WorkoutHistory({
  entries,
  onDeleteEntry,
  onClearHistory,
  onGoToWorkouts,
}: WorkoutHistoryProps) {
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const totalKm = entries.reduce((sum, e) => sum + e.finalDistanceKm, 0);
  const totalSeconds = entries.reduce((sum, e) => sum + e.totalElapsedSeconds, 0);
  const totalCalories = entries.reduce((sum, e) => sum + e.estimatedCalories, 0);

  return (
    <section aria-labelledby="history-heading">
      <div className="section-header">
        <div>
          <h1 id="history-heading" className="section-title">
            Histórico de Treinos
          </h1>
          <p className="section-subtitle">
            Registro cronológico dos treinos finalizados e salvos localmente.
          </p>
        </div>

        {entries.length > 0 && (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {confirmClearAll ? (
              <>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClearAll(false);
                  }}
                >
                  Confirmar Limpeza
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setConfirmClearAll(false)}
                >
                  Cancelar
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => setConfirmClearAll(true)}
              >
                <Trash2 size={15} />
                Limpar Histórico
              </button>
            )}
          </div>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="card empty-state">
          <HistoryIcon size={40} color="#22d3ee" />
          <h2 style={{ margin: 0, color: 'var(--text-primary)' }}>Nenhum treino registrado ainda</h2>
          <p style={{ margin: 0, maxWidth: '420px' }}>
            Finalize um treino no Modo Esteira para ver suas estatísticas de tempo, distância,
            pace e calorias aqui.
          </p>
          <button type="button" className="btn btn-primary" onClick={onGoToWorkouts}>
            Escolher um Treino
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Aggregate Summary */}
          <div className="summary-grid">
            <div className="summary-stat-card">
              <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                SESSÕES
              </span>
              <span className="summary-stat-value tabular-nums">{entries.length}</span>
            </div>
            <div className="summary-stat-card">
              <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                DISTÂNCIA ACUMULADA
              </span>
              <span className="summary-stat-value tabular-nums">{formatDistance(totalKm)} km</span>
            </div>
            <div className="summary-stat-card">
              <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                TEMPO TOTAL
              </span>
              <span className="summary-stat-value tabular-nums">
                {formatDurationHuman(totalSeconds)}
              </span>
            </div>
            <div className="summary-stat-card">
              <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                CALORIAS TOTAIS
              </span>
              <span className="summary-stat-value tabular-nums">{totalCalories} kcal</span>
            </div>
          </div>

          {/* Chronological List (newest first) */}
          <div className="history-list">
            {entries.map((entry) => (
              <article
                key={entry.id}
                className="card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>
                      {entry.workoutTitle}
                    </h2>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        marginTop: '4px',
                        fontSize: '0.82rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <Calendar size={14} />
                      <span>{formatDateTimePtBR(entry.completedAt)}</span>
                      <span>·</span>
                      <span>
                        {entry.completedBlocksCount}/{entry.totalBlocksCount} blocos
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {entry.isDistanceOverridden && (
                      <span className="pill pill-amber">Distância ajustada</span>
                    )}
                    <button
                      type="button"
                      className="btn btn-icon btn-sm btn-danger"
                      onClick={() => onDeleteEntry(entry.id)}
                      aria-label={`Remover registro ${entry.workoutTitle}`}
                      title="Excluir registro"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="stats-row">
                  <span className="stat-chip tabular-nums">
                    <Clock size={14} color="#22d3ee" />
                    <strong>{formatTimeMMSS(entry.totalElapsedSeconds)}</strong>
                  </span>
                  <span className="stat-chip tabular-nums">
                    <Gauge size={14} color="#10b981" />
                    <strong>{formatDistance(entry.finalDistanceKm)} km</strong>
                  </span>
                  <span className="stat-chip tabular-nums">
                    Pace: <strong>{formatPace(entry.averagePaceMinPerKm)} min/km</strong>
                  </span>
                  <span className="stat-chip tabular-nums">
                    <Flame size={14} color="#f97316" />
                    <strong>{entry.estimatedCalories} kcal</strong>
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
