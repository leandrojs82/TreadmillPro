import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Flag,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  BlockExecutionLog,
  CompletedWorkoutSession,
  WorkoutTemplate,
} from '../types/workout';
import {
  formatTimeMMSS,
  getBlockDurationSeconds,
  getPhaseTheme,
  getWorkoutTotalDurationSeconds,
} from '../utils/calculations';
import { workoutAudio } from '../utils/audio';
import { useWakeLock } from '../hooks/useWakeLock';
import { saveActiveWorkout } from '../utils/storage';
import { getWorkoutProgress, type ActiveWorkoutState } from '../utils/workoutProgress';
import { PhaseChart } from './PhaseChart';

interface TreadmillPlayerProps {
  workout: WorkoutTemplate;
  initialState: ActiveWorkoutState | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onComplete: (session: CompletedWorkoutSession) => void;
  onExit: () => void;
}

export function TreadmillPlayer({
  workout,
  initialState,
  soundEnabled,
  onToggleSound,
  onComplete,
  onExit,
}: TreadmillPlayerProps) {
  const blocks = workout.blocks;
  const totalPlannedSeconds = useMemo(
    () => getWorkoutTotalDurationSeconds(blocks),
    [blocks]
  );

  const modelRef = useRef<ActiveWorkoutState>(initialState ?? {
    workout, elapsedPerBlock: blocks.map(() => 0), currentIndex: 0, isRunning: true, anchorMs: Date.now(),
  });
  const initialProgress = useMemo(() => getWorkoutProgress(modelRef.current, Date.now()), []);
  const [currentIndex, setCurrentIndex] = useState(initialProgress.currentIndex);
  const [remainingSeconds, setRemainingSeconds] = useState(initialProgress.remainingSeconds);
  const [isRunning, setIsRunning] = useState(modelRef.current.isRunning);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Track exact elapsed seconds per block index for accurate post-workout distance/pace
  const [elapsedPerBlock, setElapsedPerBlock] = useState<number[]>(initialProgress.counts);
  const elapsedRef = useRef<number[]>(initialProgress.counts);
  const completedRef = useRef(false);

  const wakeLock = useWakeLock(isRunning);

  const currentBlock = blocks[currentIndex];
  const nextBlock = blocks[currentIndex + 1] ?? null;

  const totalElapsedSeconds = elapsedPerBlock.reduce((sum, s) => sum + s, 0);
  const overallProgressPct =
    totalPlannedSeconds > 0
      ? Math.min(100, (totalElapsedSeconds / totalPlannedSeconds) * 100)
      : 0;

  const buildSessionLogs = useCallback(
    (counts: number[]): BlockExecutionLog[] =>
      blocks.map((block, idx) => ({
        blockId: block.id,
        type: block.type,
        speed: block.speed,
        incline: block.incline,
        plannedSeconds: getBlockDurationSeconds(block),
        elapsedSeconds: counts[idx] ?? 0,
      })),
    [blocks]
  );

  const finishWorkout = useCallback(
    (counts: number[], playFanfare: boolean, completedAtMs = Date.now()) => {
      if (completedRef.current) return;
      completedRef.current = true;
      setIsRunning(false);
      if (playFanfare && soundEnabled) {
        workoutAudio.playCompletionFanfare();
      }
      onComplete({
        workoutId: workout.id,
        workoutTitle: workout.title,
        completedAt: new Date(completedAtMs).toISOString(),
        blockLogs: buildSessionLogs(counts),
        totalBlocksCount: blocks.length,
      });
    },
    [blocks.length, buildSessionLogs, onComplete, soundEnabled, workout.id, workout.title]
  );

  // Unlock Web Audio on mount or interaction
  useEffect(() => {
    workoutAudio.unlock();
  }, []);

  const syncProgress = useCallback(() => {
    if (completedRef.current) return;
    const model = modelRef.current;
    const progress = getWorkoutProgress(model, Date.now());
    const advancedOneSecond = progress.counts.reduce((sum, n) => sum + n, 0) -
      elapsedRef.current.reduce((sum, n) => sum + n, 0) === 1;
    if (model.isRunning && soundEnabled && document.visibilityState === 'visible' && advancedOneSecond) {
      if (progress.complete) workoutAudio.playCompletionFanfare();
      else if (progress.currentIndex !== currentIndex) workoutAudio.playTransitionChime();
      else if (progress.remainingSeconds > 0 && progress.remainingSeconds <= 5) {
        workoutAudio.playCountdownBeep(progress.remainingSeconds);
      }
    }
    elapsedRef.current = progress.counts;
    setElapsedPerBlock(progress.counts);
    setCurrentIndex(progress.currentIndex);
    setRemainingSeconds(progress.remainingSeconds);
    if (progress.complete) {
      const remainingAtAnchor = model.workout.blocks.slice(model.currentIndex).reduce((sum, block, offset) =>
        sum + getBlockDurationSeconds(block) - (offset === 0 ? model.elapsedPerBlock[model.currentIndex] ?? 0 : 0), 0);
      finishWorkout(progress.counts, false, model.anchorMs + remainingAtAnchor * 1000);
    }
  }, [currentIndex, finishWorkout, soundEnabled]);

  useEffect(() => {
    syncProgress();
    if (!isRunning) return;
    const timer = window.setInterval(syncProgress, 1000);
    document.addEventListener('visibilitychange', syncProgress);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', syncProgress);
    };
  }, [isRunning, syncProgress]);

  const commitModel = (state: ActiveWorkoutState) => {
    modelRef.current = state;
    saveActiveWorkout(state);
    setIsRunning(state.isRunning);
    const progress = getWorkoutProgress(state, Date.now());
    elapsedRef.current = progress.counts;
    setElapsedPerBlock(progress.counts);
    setCurrentIndex(progress.currentIndex);
    setRemainingSeconds(progress.remainingSeconds);
  };

  const handleTogglePlay = () => {
    workoutAudio.unlock();
    const now = Date.now();
    const progress = getWorkoutProgress(modelRef.current, now);
    commitModel({ ...modelRef.current, elapsedPerBlock: progress.counts,
      currentIndex: progress.currentIndex, isRunning: !modelRef.current.isRunning, anchorMs: now });
  };

  const handleRestart = () => {
    workoutAudio.unlock();
    completedRef.current = false;
    const resetCounts = blocks.map(() => 0);
    commitModel({ workout, elapsedPerBlock: resetCounts, currentIndex: 0, isRunning: false, anchorMs: Date.now() });
    setShowExitConfirm(false);
  };

  const handleSkipBlock = () => {
    workoutAudio.unlock();
    const now = Date.now();
    const progress = getWorkoutProgress(modelRef.current, now);
    const nextIdx = progress.currentIndex + 1;
    if (nextIdx < blocks.length) {
      if (soundEnabled) {
        workoutAudio.playTransitionChime();
      }
      commitModel({ ...modelRef.current, elapsedPerBlock: progress.counts,
        currentIndex: nextIdx, anchorMs: now });
    } else {
      finishWorkout(progress.counts, true);
    }
  };

  const handleRequestExit = () => {
    if (totalElapsedSeconds === 0) {
      onExit();
      return;
    }
    const now = Date.now();
    const progress = getWorkoutProgress(modelRef.current, now);
    commitModel({ ...modelRef.current, elapsedPerBlock: progress.counts,
      currentIndex: progress.currentIndex, isRunning: false, anchorMs: now });
    setShowExitConfirm(true);
  };

  if (!currentBlock) {
    return null;
  }

  const theme = getPhaseTheme(currentBlock.type);
  const isWarningWindow = remainingSeconds <= 10 && remainingSeconds > 0;
  const isFinalCountdown = remainingSeconds <= 5 && remainingSeconds > 0;

  return (
    <div
      className={`player-shell ${isWarningWindow && isRunning ? 'is-warning-pulse' : ''}`}
      data-testid="treadmill-player"
    >
      {/* Top Bar */}
      <header className="player-topbar">
        <button
          type="button"
          className="btn btn-sm"
          onClick={handleRequestExit}
          aria-label="Sair do Modo Esteira"
        >
          <ArrowLeft size={16} />
          Sair
        </button>

        <div style={{ textAlign: 'center', minWidth: 0, flex: 1 }}>
          <div
            style={{
              fontWeight: 800,
              fontSize: '0.95rem',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {workout.title}
          </div>
          <div
            className="tabular-nums"
            style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}
          >
            Bloco {currentIndex + 1} de {blocks.length} · Decorrido:{' '}
            {formatTimeMMSS(totalElapsedSeconds)} / {formatTimeMMSS(totalPlannedSeconds)}
          </div>
        </div>

        <span
          className={`pill ${wakeLock.isActive ? 'pill-green' : ''}`}
          title={
            wakeLock.isSupported
              ? wakeLock.isActive
                ? 'Tela mantida ativa durante o treino'
                : 'Tela ativa aguardando execução'
              : 'Wake Lock não suportado neste navegador'
          }
        >
          <Monitor size={14} />
          {wakeLock.isActive ? 'Tela Ativa' : 'Modo Esteira'}
        </span>
      </header>

      {/* Exit / Finish Early Modal Banner */}
      {showExitConfirm && (
        <div
          className="card"
          style={{
            maxWidth: '900px',
            width: '100%',
            margin: '0 auto',
            borderColor: 'rgba(245, 158, 11, 0.5)',
            background: '#171c2b',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
          role="dialog"
          aria-label="Opções ao encerrar treino"
        >
          <div>
            <strong style={{ display: 'block' }}>Treino pausado</strong>
            <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Deseja registrar o tempo já corrido ({formatTimeMMSS(totalElapsedSeconds)}) no
              histórico ou descartar?
            </span>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => finishWorkout(elapsedRef.current, false)}
            >
              <Flag size={15} />
              Finalizar e Salvar
            </button>
            <button type="button" className="btn btn-danger btn-sm" onClick={onExit}>
              Descartar
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setShowExitConfirm(false);
                commitModel({ ...modelRef.current, isRunning: true, anchorMs: Date.now() });
              }}
            >
              Continuar
            </button>
          </div>
        </div>
      )}

      {/* Main Stage */}
      <main className="player-stage">
        <PhaseChart blocks={blocks} activeIndex={currentIndex} />

        <div className="progress-track" aria-label="Progresso total do treino">
          <div className="progress-fill" style={{ width: `${overallProgressPct}%` }} />
        </div>

        <div
          className={`player-main-card ${theme.surfaceClass} ${
            isWarningWindow ? 'is-warning-border' : ''
          }`}
        >
          <div className="player-phase-header">

            <span
              className={`pill ${theme.badgeClass}`}
              style={{ fontSize: '1rem', padding: '6px 16px', letterSpacing: '0.04em' }}
            >
              {currentBlock.type.toUpperCase()}
            </span>

            {isWarningWindow && (
              <span className="pill pill-danger" role="status">
                {isFinalCountdown
                  ? `TRANSIÇÃO EM ${remainingSeconds}s!`
                  : 'ÚLTIMOS 10 SEGUNDOS — PREPARE-SE!'}
              </span>
            )}
          </div>

          {/* Countdown Timer */}
          <div className="player-timer">
            <div className="player-metric-label" style={{ marginBottom: '6px' }}>
              Tempo Restante da Fase
            </div>
            <p
              className={`player-countdown tabular-nums ${
                isWarningWindow ? 'is-warning-text' : ''
              }`}
              data-testid="player-countdown"
            >
              {formatTimeMMSS(remainingSeconds)}
            </p>
          </div>

          {/* Target Speed & Incline */}
          <div className="player-metrics-grid">
            <div className="player-metric-box">
              <span className="player-metric-label">Velocidade Alvo</span>
              <span className="player-speed-value tabular-nums" data-testid="player-speed">
                {currentBlock.speed.toFixed(1)}
              </span>
              <span className="player-metric-unit">km/h</span>
            </div>

            <div className="player-metric-box">
              <span className="player-metric-label">Inclinação</span>
              <span className="player-incline-value tabular-nums" data-testid="player-incline">
                {currentBlock.incline}%
              </span>
              <span className="player-metric-unit">rampa</span>
            </div>
          </div>
        </div>

        {/* Next Phase Preview */}
        <div className="player-next-banner" data-testid="next-phase-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ArrowRight size={18} color="#22d3ee" />
            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              PRÓXIMO BLOCO:
            </span>
          </div>

          {nextBlock ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                flexWrap: 'wrap',
                fontWeight: 800,
              }}
            >
              <span className={`pill ${getPhaseTheme(nextBlock.type).badgeClass}`}>
                {nextBlock.type}
              </span>
              <span className="tabular-nums" style={{ fontSize: '1.08rem' }}>
                {nextBlock.speed.toFixed(1)} km/h
              </span>
              <span className="tabular-nums" style={{ color: '#fde047' }}>
                {nextBlock.incline}% incl.
              </span>
              <span className="tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                ({formatTimeMMSS(getBlockDurationSeconds(nextBlock))})
              </span>
            </div>
          ) : (
            <span style={{ fontWeight: 700, color: '#6ee7b7' }}>
              Último bloco — Conclusão do treino
            </span>
          )}
        </div>
      </main>

      {/* Player Controls */}
      <footer className="player-controls">
        <button
          type="button"
          className="btn btn-primary player-ctrl-btn"
          onClick={handleTogglePlay}
          aria-label={isRunning ? 'Pausar treino' : 'Retomar treino'}
        >
          {isRunning ? <Pause size={22} /> : <Play size={22} fill="currentColor" />}
          <span>{isRunning ? 'Pausar' : 'Iniciar'}</span>
        </button>

        <button
          type="button"
          className="btn player-ctrl-btn"
          onClick={handleRestart}
          aria-label="Reiniciar treino"
        >
          <RotateCcw size={20} />
          <span>Reiniciar</span>
        </button>

        <button
          type="button"
          className="btn player-ctrl-btn"
          onClick={handleSkipBlock}
          aria-label="Pular bloco atual"
        >
          <SkipForward size={20} />
          <span>{nextBlock ? 'Pular Bloco' : 'Concluir'}</span>
        </button>

        <button
          type="button"
          className="btn player-ctrl-btn"
          onClick={() => {
            workoutAudio.unlock();
            onToggleSound();
          }}
          aria-label={soundEnabled ? 'Desativar som' : 'Ativar som'}
        >
          {soundEnabled ? <Volume2 size={20} color="#22d3ee" /> : <VolumeX size={20} color="#fca5a5" />}
          <span>{soundEnabled ? 'Som Ativo' : 'Mudo'}</span>
        </button>
      </footer>
    </div>
  );
}
