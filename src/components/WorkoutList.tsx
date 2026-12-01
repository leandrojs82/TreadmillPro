import { useState } from 'react';
import {
  Clock,
  Copy,
  Edit3,
  Flame,
  Gauge,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { WorkoutTemplate } from '../types/workout';
import {
  formatDistance,
  formatDurationHuman,
  getWorkoutEstimatedDistanceKm,
  getWorkoutTotalDurationSeconds,
} from '../utils/calculations';
import { PhaseChart } from './PhaseChart';

interface WorkoutListProps {
  workouts: WorkoutTemplate[];
  onStartWorkout: (workout: WorkoutTemplate) => void;
  onCreateWorkout: () => void;
  onEditWorkout: (workout: WorkoutTemplate) => void;
  onDuplicateWorkout: (workout: WorkoutTemplate) => void;
  onDeleteWorkout: (workoutId: string) => void;
  onResetPresets: () => void;
}

export function WorkoutList({
  workouts,
  onStartWorkout,
  onCreateWorkout,
  onEditWorkout,
  onDuplicateWorkout,
  onDeleteWorkout,
  onResetPresets,
}: WorkoutListProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  return (
    <section aria-labelledby="workouts-heading">
      <div className="section-header">
        <div>
          <h1 id="workouts-heading" className="section-title">
            Meus Treinos na Esteira
          </h1>
          <p className="section-subtitle">
            Escolha uma rotina estruturada para iniciar no Modo Esteira ou crie a sua personalizada.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onResetPresets}
            title="Restaurar treinos padrão"
          >
            <RotateCcw size={16} />
            Restaurar Padrões
          </button>
          <button type="button" className="btn btn-primary" onClick={onCreateWorkout}>
            <Plus size={18} />
            Novo Treino
          </button>
        </div>
      </div>

      {workouts.length === 0 ? (
        <div className="card empty-state">
          <Gauge size={40} color="#22d3ee" />
          <h2 style={{ margin: 0, color: 'var(--text-primary)' }}>Nenhum treino cadastrado</h2>
          <p style={{ margin: 0, maxWidth: '420px' }}>
            Crie sua primeira rotina com fases de aquecimento, corrida, tiros HIIT e desaquecimento.
          </p>
          <div style={{ display: 'flex', gap: '10px', marginTop: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={onCreateWorkout}>
              <Plus size={18} />
              Criar Primeiro Treino
            </button>
            <button type="button" className="btn" onClick={onResetPresets}>
              <RotateCcw size={16} />
              Carregar Modelos Prontos
            </button>
          </div>
        </div>
      ) : (
        <div className="workout-grid">
          {workouts.map((workout) => {
            const totalSeconds = getWorkoutTotalDurationSeconds(workout.blocks);
            const estimatedKm = getWorkoutEstimatedDistanceKm(workout.blocks);
            const maxSpeed =
              workout.blocks.length > 0
                ? Math.max(...workout.blocks.map((b) => b.speed))
                : 0;
            const isOverLimit = totalSeconds > workout.maxDurationMinutes * 60;
            const isConfirming = confirmDeleteId === workout.id;

            return (
              <article key={workout.id} className="card workout-card">
                <div className="workout-card-top">
                  <div>
                    <h2 className="workout-card-title">{workout.title}</h2>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {workout.blocks.length}{' '}
                      {workout.blocks.length === 1 ? 'fase estruturada' : 'fases estruturadas'}
                    </span>
                  </div>
                  <span className={`pill ${isOverLimit ? 'pill-danger' : 'pill-cyan'}`}>
                    Trava: {workout.maxDurationMinutes} min
                  </span>
                </div>

                <PhaseChart blocks={workout.blocks} />

                <div className="stats-row">
                  <span className="stat-chip tabular-nums">
                    <Clock size={14} color="#22d3ee" />
                    <strong>{formatDurationHuman(totalSeconds)}</strong>
                  </span>
                  <span className="stat-chip tabular-nums">
                    <Gauge size={14} color="#10b981" />
                    <strong>~{formatDistance(estimatedKm)} km</strong>
                  </span>
                  <span className="stat-chip tabular-nums">
                    <Flame size={14} color="#f97316" />
                    Máx <strong>{maxSpeed.toFixed(1)} km/h</strong>
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    flexWrap: 'wrap',
                    marginTop: 'auto',
                    paddingTop: '4px',
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ flex: '1 1 160px' }}
                    onClick={() => onStartWorkout(workout)}
                    disabled={workout.blocks.length === 0 || totalSeconds <= 0}
                  >
                    <Play size={18} fill="currentColor" />
                    Iniciar Treino
                  </button>

                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="btn btn-icon"
                      onClick={() => onEditWorkout(workout)}
                      aria-label={`Editar ${workout.title}`}
                      title="Editar treino"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-icon"
                      onClick={() => onDuplicateWorkout(workout)}
                      aria-label={`Duplicar ${workout.title}`}
                      title="Duplicar treino"
                    >
                      <Copy size={16} />
                    </button>

                    {isConfirming ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => {
                            onDeleteWorkout(workout.id);
                            setConfirmDeleteId(null);
                          }}
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-icon btn-danger"
                        onClick={() => setConfirmDeleteId(workout.id)}
                        aria-label={`Excluir ${workout.title}`}
                        title="Excluir treino"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
