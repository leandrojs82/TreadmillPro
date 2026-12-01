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
  getWorkoutTotalDurationSeconds,
  PHASE_THEMES,
} from '../utils/calculations';
import { workoutAudio } from '../utils/audio';
import { useWakeLock } from '../hooks/useWakeLock';
import { PhaseChart } from './PhaseChart';

interface TreadmillPlayerProps {
  workout: WorkoutTemplate;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onComplete: (session: CompletedWorkoutSession) => void;
  onExit: () => void;
}

export function TreadmillPlayer({
  workout,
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

  const [currentIndex, setCurrentIndex] = useState(0);
  const initialRemaining = blocks[0] ? getBlockDurationSeconds(blocks[0]) : 0;
  const [remainingSeconds, setRemainingSeconds] = useState(initialRemaining);
  const remainingRef = useRef(initialRemaining);
  const [isRunning, setIsRunning] = useState(true);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Track exact elapsed seconds per block index for accurate post-workout distance/pace
  const [elapsedPerBlock, setElapsedPerBlock] = useState<number[]>(() =>
    blocks.map(() => 0)
  );
  const elapsedRef = useRef<number[]>(blocks.map(() => 0));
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
    (counts: number[], playFanfare: boolean) => {
      if (completedRef.current) return;
      completedRef.current = true;
      setIsRunning(false);
      if (playFanfare && soundEnabled) {
        workoutAudio.playCompletionFanfare();
      }
      onComplete({
        workoutId: workout.id,
        workoutTitle: workout.title,
        completedAt: new Date().toISOString(),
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

  // Main countdown timer loop (1s tick)
  useEffect(() => {
    if (!isRunning || !currentBlock || completedRef.current) return;

    const timer = window.setInterval(() => {
      // Record 1 second elapsed for the active block
      const nextCounts = [...elapsedRef.current];
      nextCounts[currentIndex] = (nextCounts[currentIndex] ?? 0) + 1;
      elapsedRef.current = nextCounts;
      setElapsedPerBlock(nextCounts);

      const nextRemaining = remainingRef.current - 1;

      if (nextRemaining > 0) {
        if (nextRemaining <= 5 && soundEnabled) {
          workoutAudio.playCountdownBeep(nextRemaining);
        }
        remainingRef.current = nextRemaining;
        setRemainingSeconds(nextRemaining);
        return;
      }

      // Phase reached 0 -> advance or finish
      const nextIdx = currentIndex + 1;
      if (nextIdx < blocks.length) {
        if (soundEnabled) {
          workoutAudio.playTransitionChime();
        }
        const nextBlockSeconds = getBlockDurationSeconds(blocks[nextIdx]);
        remainingRef.current = nextBlockSeconds;
        setCurrentIndex(nextIdx);
        setRemainingSeconds(nextBlockSeconds);
        return;
      }

      // Completed all blocks
      remainingRef.current = 0;
      setRemainingSeconds(0);
      finishWorkout(nextCounts, true);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [blocks, currentBlock, currentIndex, finishWorkout, isRunning, soundEnabled]);

  const handleTogglePlay = () => {
    workoutAudio.unlock();
    setIsRunning((prev) => !prev);
  };

  const handleRestart = () => {
    workoutAudio.unlock();
    completedRef.current = false;
    const resetCounts = blocks.map(() => 0);
    const firstBlockSeconds = blocks[0] ? getBlockDurationSeconds(blocks[0]) : 0;
    elapsedRef.current = resetCounts;
    remainingRef.current = firstBlockSeconds;
    setElapsedPerBlock(resetCounts);
    setCurrentIndex(0);
    setRemainingSeconds(firstBlockSeconds);
    setIsRunning(false);
    setShowExitConfirm(false);
  };

  const handleSkipBlock = () => {
    workoutAudio.unlock();
    const nextIdx = currentIndex + 1;
    if (nextIdx < blocks.length) {
      if (soundEnabled) {
        workoutAudio.playTransitionChime();
      }
      const nextBlockSeconds = getBlockDurationSeconds(blocks[nextIdx]);
      remainingRef.current = nextBlockSeconds;
      setCurrentIndex(nextIdx);
      setRemainingSeconds(nextBlockSeconds);
    } else {
      remainingRef.current = 0;
      setRemainingSeconds(0);
      finishWorkout(elapsedRef.current, true);
    }
  };

  const handleRequestExit = () => {
    if (totalElapsedSeconds === 0) {
      onExit();
      return;
    }
    setIsRunning(false);
    setShowExitConfirm(true);
  };

  if (!currentBlock) {
    return null;
  }

  const theme = PHASE_THEMES[currentBlock.type];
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
                setIsRunning(true);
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
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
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
          <div>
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
              <span className={`pill ${PHASE_THEMES[nextBlock.type].badgeClass}`}>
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
