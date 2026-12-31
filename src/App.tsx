import { useEffect, useState } from 'react';
import { Activity, Dumbbell, History, PlusCircle } from 'lucide-react';
import type {
  AppView,
  CompletedWorkoutSession,
  WorkoutHistoryEntry,
  WorkoutTemplate,
} from './types/workout';
import {
  clearActiveWorkout,
  clearPendingSession,
  loadActiveWorkout,
  loadHistory,
  loadPendingSession,
  loadSoundEnabled,
  loadWorkouts,
  resetWorkoutsToPresets,
  saveHistory,
  saveActiveWorkout,
  savePendingSession,
  saveSoundEnabled,
  saveWorkouts,
} from './utils/storage';
import type { ActiveWorkoutState } from './utils/workoutProgress';
import { WorkoutList } from './components/WorkoutList';
import { WorkoutBuilder } from './components/WorkoutBuilder';
import { TreadmillPlayer } from './components/TreadmillPlayer';
import { WorkoutSummary } from './components/WorkoutSummary';
import { WorkoutHistory } from './components/WorkoutHistory';

export function App() {
  const [restoredWorkout] = useState(() => loadActiveWorkout());
  const [restoredSession] = useState(() => loadPendingSession());
  const [view, setView] = useState<AppView>(() => restoredSession ? 'summary' : restoredWorkout ? 'player' : 'workouts');
  const [workouts, setWorkouts] = useState<WorkoutTemplate[]>(() => loadWorkouts());
  const [history, setHistory] = useState<WorkoutHistoryEntry[]>(() => loadHistory());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => loadSoundEnabled());

  const [editingWorkout, setEditingWorkout] = useState<WorkoutTemplate | null>(null);
  const [activeWorkout, setActiveWorkout] = useState<WorkoutTemplate | null>(restoredSession ? null : restoredWorkout?.workout ?? null);
  const [activeState, setActiveState] = useState<ActiveWorkoutState | null>(restoredSession ? null : restoredWorkout);
  const [completedSession, setCompletedSession] = useState<CompletedWorkoutSession | null>(
    restoredSession
  );

  useEffect(() => {
    saveWorkouts(workouts);
  }, [workouts]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  useEffect(() => {
    saveSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  const handleStartWorkout = (workout: WorkoutTemplate) => {
    const state: ActiveWorkoutState = {
      workout,
      elapsedPerBlock: workout.blocks.map(() => 0),
      currentIndex: 0,
      isRunning: true,
      anchorMs: Date.now(),
    };
    saveActiveWorkout(state);
    setActiveState(state);
    setActiveWorkout(workout);
    setView('player');
  };

  const handleCreateWorkout = () => {
    setEditingWorkout(null);
    setView('builder');
  };

  const handleEditWorkout = (workout: WorkoutTemplate) => {
    setEditingWorkout(workout);
    setView('builder');
  };

  const handleDuplicateWorkout = (workout: WorkoutTemplate) => {
    const copy: WorkoutTemplate = {
      ...workout,
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: `${workout.title} (Cópia)`,
      blocks: workout.blocks.map((b, idx) => ({
        ...b,
        id: `block-${Date.now()}-${idx}`,
      })),
    };
    setWorkouts((prev) => [copy, ...prev]);
  };

  const handleDeleteWorkout = (workoutId: string) => {
    setWorkouts((prev) => prev.filter((w) => w.id !== workoutId));
  };

  const handleResetPresets = () => {
    setWorkouts(resetWorkoutsToPresets());
  };

  const handleSaveWorkout = (saved: WorkoutTemplate) => {
    setWorkouts((prev) => {
      const exists = prev.some((w) => w.id === saved.id);
      if (exists) {
        return prev.map((w) => (w.id === saved.id ? saved : w));
      }
      return [saved, ...prev];
    });
    setEditingWorkout(null);
    setView('workouts');
  };

  const handlePlayerComplete = (session: CompletedWorkoutSession) => {
    savePendingSession(session);
    clearActiveWorkout();
    setActiveState(null);
    setActiveWorkout(null);
    setCompletedSession(session);
    setView('summary');
  };

  const handleSaveHistoryEntry = (entry: WorkoutHistoryEntry) => {
    clearPendingSession();
    setHistory((prev) => [entry, ...prev]);
    setCompletedSession(null);
    setView('history');
  };

  const handleDeleteHistoryEntry = (entryId: string) => {
    setHistory((prev) => prev.filter((e) => e.id !== entryId));
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  // Fullscreen high-contrast Treadmill Mode without navigation chrome
  if (view === 'player' && activeWorkout) {
    return (
      <TreadmillPlayer
        workout={activeWorkout}
        initialState={activeState}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onComplete={handlePlayerComplete}
        onExit={() => {
          clearActiveWorkout();
          setActiveState(null);
          setActiveWorkout(null);
          setView('workouts');
        }}
      />
    );
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="brand">
            <div className="brand-mark">
              <Activity size={20} />
            </div>
            <div>
              <p className="brand-title">TreadmillPro</p>
              <p className="brand-sub">Treinos de Esteira · 100% Offline</p>
            </div>
          </div>

          <nav className="desktop-nav" aria-label="Navegação principal">
            <button
              type="button"
              className={`nav-btn ${view === 'workouts' ? 'is-active' : ''}`}
              onClick={() => setView('workouts')}
            >
              <Dumbbell size={17} />
              Treinos ({workouts.length})
            </button>
            <button
              type="button"
              className={`nav-btn ${view === 'builder' ? 'is-active' : ''}`}
              onClick={handleCreateWorkout}
            >
              <PlusCircle size={17} />
              Construtor
            </button>
            <button
              type="button"
              className={`nav-btn ${view === 'history' ? 'is-active' : ''}`}
              onClick={() => setView('history')}
            >
              <History size={17} />
              Histórico ({history.length})
            </button>
          </nav>
        </div>
      </header>

      <main className="app-main">
        {view === 'workouts' && (
          <WorkoutList
            workouts={workouts}
            onStartWorkout={handleStartWorkout}
            onCreateWorkout={handleCreateWorkout}
            onEditWorkout={handleEditWorkout}
            onDuplicateWorkout={handleDuplicateWorkout}
            onDeleteWorkout={handleDeleteWorkout}
            onResetPresets={handleResetPresets}
          />
        )}

        {view === 'builder' && (
          <WorkoutBuilder
            initialWorkout={editingWorkout}
            onSave={handleSaveWorkout}
            onCancel={() => {
              setEditingWorkout(null);
              setView('workouts');
            }}
          />
        )}

        {view === 'summary' && completedSession && (
          <WorkoutSummary
            session={completedSession}
            onSaveToHistory={handleSaveHistoryEntry}
            onDiscard={() => {
              clearPendingSession();
              setCompletedSession(null);
              setView('workouts');
            }}
          />
        )}

        {view === 'history' && (
          <WorkoutHistory
            entries={history}
            onDeleteEntry={handleDeleteHistoryEntry}
            onClearHistory={handleClearHistory}
            onGoToWorkouts={() => setView('workouts')}
          />
        )}
      </main>

      <nav className="mobile-nav" aria-label="Navegação móvel">
        <button
          type="button"
          className={`nav-btn ${view === 'workouts' ? 'is-active' : ''}`}
          onClick={() => setView('workouts')}
        >
          <Dumbbell size={19} />
          <span>Treinos</span>
        </button>
        <button
          type="button"
          className={`nav-btn ${view === 'builder' ? 'is-active' : ''}`}
          onClick={handleCreateWorkout}
        >
          <PlusCircle size={19} />
          <span>Criar</span>
        </button>
        <button
          type="button"
          className={`nav-btn ${view === 'history' ? 'is-active' : ''}`}
          onClick={() => setView('history')}
        >
          <History size={19} />
          <span>Histórico</span>
        </button>
      </nav>
    </div>
  );
}

export default App;
