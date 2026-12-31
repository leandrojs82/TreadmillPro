import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Copy,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { PHASE_TYPES, type CustomPhase, type PhaseType, type WorkoutBlock, type WorkoutTemplate } from '../types/workout';
import {
  formatDistance,
  formatTimeMMSS,
  getBlockDurationSeconds,
  getWorkoutEstimatedDistanceKm,
  getWorkoutTotalDurationSeconds,
  getPhaseTheme,
} from '../utils/calculations';
import { loadCustomPhases, saveCustomPhases } from '../utils/storage';
import { PhaseChart } from './PhaseChart';

interface WorkoutBuilderProps {
  initialWorkout: WorkoutTemplate | null;
  onSave: (workout: WorkoutTemplate) => void;
  onCancel: () => void;
}

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function createDefaultBlock(type: string = 'Corrida'): WorkoutBlock {
  const defaults: Record<PhaseType, { speed: number; min: number; sec: number; incline: number }> = {
    Aquecimento: { speed: 5.5, min: 5, sec: 0, incline: 1 },
    Corrida: { speed: 8.5, min: 5, sec: 0, incline: 1 },
    Tiro: { speed: 12.0, min: 2, sec: 0, incline: 2 },
    Desaquecimento: { speed: 5.0, min: 4, sec: 0, incline: 0 },
  };
  const d = Object.prototype.hasOwnProperty.call(defaults, type)
    ? defaults[type as PhaseType]
    : { speed: 0, min: 0, sec: 0, incline: 0 };
  return {
    id: createId('block'),
    type,
    speed: d.speed,
    durationMinutes: d.min,
    durationSeconds: d.sec,
    incline: d.incline,
  };
}

export function WorkoutBuilder({ initialWorkout, onSave, onCancel }: WorkoutBuilderProps) {
  const isEditing = Boolean(initialWorkout);
  const [customPhases, setCustomPhases] = useState<CustomPhase[]>(loadCustomPhases);
  const [showPhaseManager, setShowPhaseManager] = useState(false);
  const [newPhaseName, setNewPhaseName] = useState('');
  const [editingPhaseId, setEditingPhaseId] = useState<string | null>(null);
  const [editingPhaseName, setEditingPhaseName] = useState('');
  const [deletingPhaseId, setDeletingPhaseId] = useState<string | null>(null);
  const [phaseError, setPhaseError] = useState('');

  const [title, setTitle] = useState(initialWorkout?.title ?? '');
  const [maxDurationMinutes, setMaxDurationMinutes] = useState<number>(
    initialWorkout?.maxDurationMinutes ?? 30
  );
  const [blocks, setBlocks] = useState<WorkoutBlock[]>(() =>
    initialWorkout
      ? initialWorkout.blocks.map((b) => ({ ...b }))
      : [
          createDefaultBlock('Aquecimento'),
          createDefaultBlock('Corrida'),
          createDefaultBlock('Desaquecimento'),
        ]
  );

  const totalSeconds = getWorkoutTotalDurationSeconds(blocks);
  const maxLimitSeconds = Math.max(1, maxDurationMinutes) * 60;
  const isOverLimit = totalSeconds > maxLimitSeconds;
  const remainingSeconds = maxLimitSeconds - totalSeconds;
  const progressPct = Math.min(100, (totalSeconds / maxLimitSeconds) * 100);
  const estimatedKm = getWorkoutEstimatedDistanceKm(blocks);

  const hasEmptyTitle = title.trim().length === 0;
  const hasInvalidMaxDuration = !Number.isFinite(maxDurationMinutes) || maxDurationMinutes < 1;
  const hasZeroDurationBlock = blocks.some((b) => getBlockDurationSeconds(b) <= 0);
  const hasInvalidSpeedBlock = blocks.some((b) => !Number.isFinite(b.speed) || b.speed <= 0);
  const hasNoBlocks = blocks.length === 0;

  const canSave =
    !hasEmptyTitle &&
    !hasInvalidMaxDuration &&
    !hasNoBlocks &&
    !hasZeroDurationBlock &&
    !hasInvalidSpeedBlock &&
    !isOverLimit;

  const updateBlock = (blockId: string, patch: Partial<WorkoutBlock>) => {
    setBlocks((prev) =>
      prev.map((block) => (block.id === blockId ? { ...block, ...patch } : block))
    );
  };

  const addBlock = (type: string) => {
    setBlocks((prev) => [...prev, createDefaultBlock(type)]);
  };

  const persistPhases = (next: CustomPhase[]) => {
    setCustomPhases(next);
    saveCustomPhases(next);
  };

  const validPhaseName = (value: string, exceptId?: string) => {
    const name = value.trim();
    if (!name) return 'Informe o nome da fase.';
    const normalized = name.toLocaleLowerCase('pt-BR');
    if (PHASE_TYPES.some((phase) => phase.toLocaleLowerCase('pt-BR') === normalized) ||
      customPhases.some((phase) => phase.id !== exceptId && phase.name.toLocaleLowerCase('pt-BR') === normalized)) {
      return 'Já existe uma fase com esse nome.';
    }
    return '';
  };

  const createPhase = () => {
    const error = validPhaseName(newPhaseName);
    setPhaseError(error);
    if (error) return;
    const name = newPhaseName.trim();
    persistPhases([...customPhases, { id: createId('phase'), name }]);
    addBlock(name);
    setNewPhaseName('');
    setShowPhaseManager(false);
  };

  const renamePhase = (id: string) => {
    const error = validPhaseName(editingPhaseName, id);
    setPhaseError(error);
    if (error) return;
    persistPhases(customPhases.map((phase) => phase.id === id ? { ...phase, name: editingPhaseName.trim() } : phase));
    setEditingPhaseId(null);
    setEditingPhaseName('');
  };

  const deletePhase = (id: string) => {
    persistPhases(customPhases.filter((phase) => phase.id !== id));
    setDeletingPhaseId(null);
  };

  const duplicateBlock = (index: number) => {
    setBlocks((prev) => {
      const source = prev[index];
      if (!source) return prev;
      const copy: WorkoutBlock = { ...source, id: createId('block') };
      const next = [...prev];
      next.splice(index + 1, 0, copy);
      return next;
    });
  };

  const removeBlock = (blockId: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== blockId));
  };

  const moveBlock = (index: number, direction: -1 | 1) => {
    setBlocks((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;

    const template: WorkoutTemplate = {
      id: initialWorkout?.id ?? `custom-${Date.now()}`,
      title: title.trim(),
      maxDurationMinutes: Math.max(1, Math.round(maxDurationMinutes)),
      blocks: blocks.map((b) => ({
        ...b,
        speed: Number(Math.max(0.5, Math.min(30, b.speed)).toFixed(1)),
        durationMinutes: Math.max(0, Math.floor(b.durationMinutes)),
        durationSeconds: Math.max(0, Math.min(59, Math.floor(b.durationSeconds))),
        incline: Number(Math.max(0, Math.min(20, b.incline)).toFixed(1)),
      })),
    };

    onSave(template);
  };

  return (
    <section aria-labelledby="builder-heading">
      <div className="section-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button type="button" className="btn btn-icon" onClick={onCancel} aria-label="Voltar">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 id="builder-heading" className="section-title">
              {isEditing ? 'Editar Treino' : 'Novo Treino Estruturado'}
            </h1>
            <p className="section-subtitle">
              Configure blocos sequenciais com velocidade, inclinação e trava máxima de duração.
            </p>
          </div>
        </div>
      </div>

      <form className="builder-layout" onSubmit={handleSubmit}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="field-grid field-grid-2">
            <label className="field-label">
              Título do Treino
              <input
                type="text"
                className="input"
                placeholder="Ex: Pirâmide 30 min"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={60}
                required
              />
            </label>

            <label className="field-label">
              Trava de Tempo Máximo (min)
              <input
                type="number"
                className="input tabular-nums"
                min={1}
                max={180}
                step={1}
                value={maxDurationMinutes}
                onChange={(e) => setMaxDurationMinutes(Number(e.target.value))}
                required
              />
            </label>
          </div>

          <PhaseChart blocks={blocks} />
        </div>

        {/* RF-2.2 Duration Lock Banner */}
        <div className={`card duration-lock-card ${isOverLimit ? 'is-exceeded' : ''}`}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span className="tabular-nums" style={{ fontWeight: 800, fontSize: '1.05rem' }}>
                Total das Fases: {formatTimeMMSS(totalSeconds)} / Limite:{' '}
                {formatTimeMMSS(maxLimitSeconds)}
              </span>
              <span className="pill pill-green tabular-nums">
                Distância est.: {formatDistance(estimatedKm)} km
              </span>
            </div>

            {isOverLimit ? (
              <span className="pill pill-danger tabular-nums">
                Excedido em {formatTimeMMSS(Math.abs(remainingSeconds))}
              </span>
            ) : (
              <span className="pill pill-cyan tabular-nums">
                <Check size={14} />
                Restam {formatTimeMMSS(remainingSeconds)} na trava
              </span>
            )}
          </div>

          <div className="progress-track">
            <div
              className={`progress-fill ${isOverLimit ? 'is-exceeded' : ''}`}
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {isOverLimit && (
            <div className="alert-banner alert-danger" role="alert">
              <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>
                A soma das fases ({formatTimeMMSS(totalSeconds)}) ultrapassa a trava máxima de{' '}
                {maxDurationMinutes} minutos. Reduza a duração dos blocos ou aumente o limite para
                salvar.
              </span>
            </div>
          )}
        </div>

        {/* Blocks List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px',
            }}
          >
            <h2 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 800 }}>
              Fases do Treino ({blocks.length})
            </h2>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {PHASE_TYPES.map((phase) => (
                <button
                  key={phase}
                  type="button"
                  className={`btn btn-sm ${getPhaseTheme(phase).badgeClass}`}
                  onClick={() => addBlock(phase)}
                >
                  <Plus size={14} />
                  {phase}
                </button>
              ))}
              {customPhases.map((phase) => (
                <button key={phase.id} type="button"
                  className={`btn btn-sm ${getPhaseTheme(phase.name).badgeClass}`}
                  onClick={() => addBlock(phase.name)}>
                  <Plus size={14} />{phase.name}
                </button>
              ))}
              <button type="button" className="btn btn-sm" onClick={() => {
                setShowPhaseManager((open) => !open);
                setPhaseError('');
              }}>
                <Plus size={14} />Nova fase
              </button>
            </div>
          </div>

          {showPhaseManager && (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h3 style={{ margin: 0 }}>Fases personalizadas</h3>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'end' }}>
                <label className="field-label" style={{ flex: '1 1 200px' }}>
                  Nome da nova fase
                  <input className="input" type="text" maxLength={40} value={newPhaseName}
                    onChange={(event) => { setNewPhaseName(event.target.value); setPhaseError(''); }}
                    onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); createPhase(); } }} />
                </label>
                <button type="button" className="btn btn-primary btn-sm" onClick={createPhase}>Cadastrar e adicionar</button>
              </div>
              {phaseError && <p role="alert" style={{ margin: 0, color: '#fca5a5' }}>{phaseError}</p>}
              {customPhases.map((phase) => (
                <div key={phase.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  {editingPhaseId === phase.id ? (
                    <>
                      <input className="input" aria-label={`Novo nome de ${phase.name}`} type="text"
                        maxLength={40} value={editingPhaseName}
                        onChange={(event) => { setEditingPhaseName(event.target.value); setPhaseError(''); }}
                        onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); renamePhase(phase.id); } }} />
                      <button type="button" className="btn btn-sm" onClick={() => renamePhase(phase.id)}>Salvar nome</button>
                      <button type="button" className="btn btn-sm" onClick={() => setEditingPhaseId(null)}>Cancelar</button>
                    </>
                  ) : deletingPhaseId === phase.id ? (
                    <>
                      <span>Excluir {phase.name} do catálogo?</span>
                      <button type="button" className="btn btn-sm btn-danger" onClick={() => deletePhase(phase.id)}>Confirmar exclusão</button>
                      <button type="button" className="btn btn-sm" onClick={() => setDeletingPhaseId(null)}>Cancelar</button>
                    </>
                  ) : (
                    <>
                      <span className={`pill ${getPhaseTheme(phase.name).badgeClass}`}>{phase.name}</span>
                      <button type="button" className="btn btn-sm" aria-label={`Editar fase ${phase.name}`}
                        onClick={() => { setEditingPhaseId(phase.id); setEditingPhaseName(phase.name); setPhaseError(''); }}>
                        Editar
                      </button>
                      <button type="button" className="btn btn-sm btn-danger" aria-label={`Excluir fase ${phase.name}`}
                        onClick={() => setDeletingPhaseId(phase.id)}>
                        Excluir
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          {blocks.length === 0 ? (
            <div className="card empty-state">
              <p style={{ margin: 0 }}>
                Nenhuma fase adicionada. Use os botões acima para inserir blocos no treino.
              </p>
            </div>
          ) : (
            blocks.map((block, index) => {
              const theme = getPhaseTheme(block.type);
              const blockSeconds = getBlockDurationSeconds(block);

              return (
                <div
                  key={block.id}
                  className="card block-editor-card"
                  style={{ borderLeftColor: theme.accentHex }}
                >
                  <div className="block-editor-top">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span
                        className="tabular-nums"
                        style={{
                          fontWeight: 800,
                          color: 'var(--text-secondary)',
                          fontSize: '0.88rem',
                        }}
                      >
                        #{index + 1}
                      </span>
                      <span className={`pill ${theme.badgeClass}`}>{block.type}</span>
                      <span className="tabular-nums" style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                        {formatTimeMMSS(blockSeconds)} · {block.speed.toFixed(1)} km/h ·{' '}
                        {block.incline}%
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        type="button"
                        className="btn btn-icon btn-sm"
                        onClick={() => moveBlock(index, -1)}
                        disabled={index === 0}
                        aria-label={`Mover fase ${index + 1} para cima`}
                        title="Mover para cima"
                      >
                        <ArrowUp size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-icon btn-sm"
                        onClick={() => moveBlock(index, 1)}
                        disabled={index === blocks.length - 1}
                        aria-label={`Mover fase ${index + 1} para baixo`}
                        title="Mover para baixo"
                      >
                        <ArrowDown size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-icon btn-sm"
                        onClick={() => duplicateBlock(index)}
                        aria-label={`Duplicar fase ${index + 1}`}
                        title="Duplicar fase"
                      >
                        <Copy size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-icon btn-sm btn-danger"
                        onClick={() => removeBlock(block.id)}
                        aria-label={`Remover fase ${index + 1}`}
                        title="Remover fase"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="block-controls-grid">
                    <label className="field-label">
                      Tipo de Fase
                      <select
                        className="input"
                        value={block.type}
                        onChange={(e) =>
                          updateBlock(block.id, { type: e.target.value })
                        }
                      >
                        {PHASE_TYPES.map((phase) => (
                          <option key={phase} value={phase}>
                            {phase}
                          </option>
                        ))}
                        {customPhases.map((phase) => (
                          <option key={phase.id} value={phase.name}>{phase.name}</option>
                        ))}
                        {!PHASE_TYPES.some((phase) => phase === block.type) &&
                          !customPhases.some((phase) => phase.name === block.type) && (
                            <option value={block.type}>{block.type}</option>
                          )}
                      </select>
                    </label>

                    <div className="field-label">
                      <span>Velocidade (km/h)</span>
                      <div className="stepper-row">
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() =>
                            updateBlock(block.id, {
                              speed: Number(Math.max(0.5, block.speed - 0.5).toFixed(1)),
                            })
                          }
                          aria-label="Diminuir velocidade"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          className="input tabular-nums"
                          min={0.5}
                          max={30}
                          step={0.1}
                          value={block.speed}
                          onChange={(e) =>
                            updateBlock(block.id, { speed: Number(e.target.value) })
                          }
                        />
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() =>
                            updateBlock(block.id, {
                              speed: Number(Math.min(30, block.speed + 0.5).toFixed(1)),
                            })
                          }
                          aria-label="Aumentar velocidade"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="field-label">
                      <span>Duração (min : seg)</span>
                      <div className="stepper-row">
                        <input
                          type="number"
                          className="input tabular-nums"
                          min={0}
                          max={180}
                          step={1}
                          aria-label="Minutos da fase"
                          value={block.durationMinutes}
                          onChange={(e) =>
                            updateBlock(block.id, {
                              durationMinutes: Math.max(0, Number(e.target.value)),
                            })
                          }
                        />
                        <span style={{ fontWeight: 800 }}>:</span>
                        <input
                          type="number"
                          className="input tabular-nums"
                          min={0}
                          max={59}
                          step={5}
                          aria-label="Segundos da fase"
                          value={block.durationSeconds}
                          onChange={(e) =>
                            updateBlock(block.id, {
                              durationSeconds: Math.max(
                                0,
                                Math.min(59, Number(e.target.value))
                              ),
                            })
                          }
                        />
                      </div>
                    </div>

                    <div className="field-label">
                      <span>Inclinação (%)</span>
                      <div className="stepper-row">
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() =>
                            updateBlock(block.id, {
                              incline: Number(Math.max(0, block.incline - 0.5).toFixed(1)),
                            })
                          }
                          aria-label="Diminuir inclinação"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          className="input tabular-nums"
                          min={0}
                          max={20}
                          step={0.5}
                          value={block.incline}
                          onChange={(e) =>
                            updateBlock(block.id, { incline: Number(e.target.value) })
                          }
                        />
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() =>
                            updateBlock(block.id, {
                              incline: Number(Math.min(20, block.incline + 0.5).toFixed(1)),
                            })
                          }
                          aria-label="Aumentar inclinação"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  {blockSeconds <= 0 && (
                    <span style={{ color: '#fca5a5', fontSize: '0.82rem', fontWeight: 600 }}>
                      Cada fase precisa ter pelo menos 1 segundo de duração.
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Sticky Save Footer */}
        <div
          className="card"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            {hasEmptyTitle && 'Informe um título para o treino. '}
            {hasNoBlocks && 'Adicione ao menos 1 fase. '}
            {hasZeroDurationBlock && 'Corrija fases com duração 00:00. '}
            {hasInvalidSpeedBlock && 'Informe velocidade maior que 0 km/h. '}
            {isOverLimit && 'Ajuste o tempo total dentro da trava máxima.'}
            {canSave && 'Tudo pronto! O treino será salvo localmente para uso offline.'}
          </div>

          <div style={{ display: 'flex', gap: '10px', marginLeft: 'auto' }}>
            <button type="button" className="btn" onClick={onCancel}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={!canSave}>
              <Save size={18} />
              Salvar Treino
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
