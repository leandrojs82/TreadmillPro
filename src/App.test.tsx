import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { workoutAudio } from './utils/audio';
import '@testing-library/jest-dom/vitest';

describe('TreadmillPro App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('renders preset workouts and blocks saving when builder exceeds maxDurationMinutes', () => {
    render(<App />);

    expect(screen.getByText('Pirâmide 30 min')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Novo Treino/i }));

    const titleInput = screen.getByPlaceholderText('Ex: Pirâmide 30 min');
    fireEvent.change(titleInput, { target: { value: 'Treino Teste 10m' } });

    const maxDurationInput = screen.getByLabelText(/Trava de Tempo Máximo/i);
    fireEvent.change(maxDurationInput, { target: { value: '10' } });

    // Default blocks are 5 + 5 + 4 = 14 min > 10 min limit -> should show alert and disable Save
    expect(screen.getByRole('alert')).toHaveTextContent(/ultrapassa a trava máxima/i);
    const saveBtn = screen.getByRole('button', { name: /Salvar Treino/i });
    expect(saveBtn).toBeDisabled();

    // Increasing limit to 15 allows saving
    fireEvent.change(maxDurationInput, { target: { value: '15' } });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(saveBtn).toBeEnabled();

    fireEvent.click(saveBtn);
    expect(screen.getByText('Treino Teste 10m')).toBeInTheDocument();
  });

  it('runs player countdown, triggers audio beeps in last 5s, shows last-10s warning, completes to summary, and saves history', () => {
    vi.useFakeTimers();
    const beepSpy = vi.spyOn(workoutAudio, 'playCountdownBeep').mockImplementation(() => {});
    const chimeSpy = vi.spyOn(workoutAudio, 'playTransitionChime').mockImplementation(() => {});
    const fanfareSpy = vi.spyOn(workoutAudio, 'playCompletionFanfare').mockImplementation(() => {});

    // Seed a fast 12-second workout to test full lifecycle cleanly
    localStorage.setItem(
      'treadmillpro.workouts.v1',
      JSON.stringify([
        {
          id: 'fast-test',
          title: 'Sprint Rápido',
          maxDurationMinutes: 5,
          blocks: [
            {
              id: 'b1',
              type: 'Tiro',
              speed: 12.0,
              durationMinutes: 0,
              durationSeconds: 12,
              incline: 2,
            },
            {
              id: 'b2',
              type: 'Desaquecimento',
              speed: 6.0,
              durationMinutes: 0,
              durationSeconds: 5,
              incline: 0,
            },
          ],
        },
      ])
    );

    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Iniciar Treino/i }));

    expect(screen.getByTestId('player-speed')).toHaveTextContent('12.0');
    expect(screen.getByTestId('player-incline')).toHaveTextContent('2%');
    expect(screen.getByTestId('player-countdown')).toHaveTextContent('00:12');
    expect(screen.getByTestId('next-phase-banner')).toHaveTextContent('6.0 km/h');

    // Advance 3 seconds -> 9s remaining -> triggers last-10s warning
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByTestId('player-countdown')).toHaveTextContent('00:09');
    expect(screen.getByRole('status')).toHaveTextContent(/ÚLTIMOS 10 SEGUNDOS/i);

    // Advance remaining 9 seconds of block 1 -> plays 5..1 beeps + transition chime -> block 2
    act(() => {
      vi.advanceTimersByTime(9000);
    });
    expect(beepSpy).toHaveBeenCalledTimes(5);
    expect(chimeSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('player-speed')).toHaveTextContent('6.0');
    expect(screen.getByTestId('player-countdown')).toHaveTextContent('00:05');

    // Advance 5 seconds of block 2 -> completes workout -> opens summary
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(fanfareSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Treino Concluído!')).toBeInTheDocument();

    // Override distance manually and save to history
    const distanceInput = screen.getByLabelText(/Distância final em km/i);
    fireEvent.change(distanceInput, { target: { value: '0.50' } });
    expect(screen.getByTestId('summary-distance')).toHaveTextContent('0,50 km');

    fireEvent.click(screen.getByRole('button', { name: /Salvar no Histórico/i }));

    expect(screen.getByText('Histórico de Treinos')).toBeInTheDocument();
    expect(screen.getByText('Sprint Rápido')).toBeInTheDocument();
    expect(screen.getByText('Distância ajustada')).toBeInTheDocument();
  });

  it('supports pause/resume, mute toggle, skip block, and deleting workouts', () => {
    vi.useFakeTimers();
    render(<App />);

    // Delete a preset workout with confirmation
    fireEvent.click(screen.getByRole('button', { name: /Excluir Caminhada em Rampa 25 min/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirmar/i }));
    expect(screen.queryByText('Caminhada em Rampa 25 min')).not.toBeInTheDocument();

    // Start Pirâmide 30 min
    const startButtons = screen.getAllByRole('button', { name: /Iniciar Treino/i });
    fireEvent.click(startButtons[0]);

    // Pause and verify timer doesn't tick
    fireEvent.click(screen.getByRole('button', { name: /Pausar treino/i }));
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByTestId('player-countdown')).toHaveTextContent('05:00');

    // Mute toggle
    fireEvent.click(screen.getByRole('button', { name: /Desativar som/i }));
    expect(screen.getByRole('button', { name: /Ativar som/i })).toBeInTheDocument();

    // Skip block moves to block 2 (8.5 km/h)
    fireEvent.click(screen.getByRole('button', { name: /Pular bloco atual/i }));
    expect(screen.getByTestId('player-speed')).toHaveTextContent('8.5');
  });

  it('catches up across phases after the page was suspended without timer callbacks', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T10:00:00Z'));
    localStorage.setItem('treadmillpro.workouts.v1', JSON.stringify([{
      id: 'short', title: 'Curto', maxDurationMinutes: 5,
      blocks: [
        { id: 'one', type: 'Tiro', speed: 10, durationMinutes: 0, durationSeconds: 10, incline: 0 },
        { id: 'two', type: 'Corrida', speed: 6, durationMinutes: 0, durationSeconds: 20, incline: 0 },
      ],
    }]));
    const mounted = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Iniciar Treino/i }));
    vi.setSystemTime(new Date('2026-01-01T10:00:15Z'));
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(screen.getByTestId('player-speed')).toHaveTextContent('6.0');
    expect(screen.getByTestId('player-countdown')).toHaveTextContent('00:15');
    fireEvent.click(screen.getByRole('button', { name: /Pausar treino/i }));
    vi.setSystemTime(new Date('2026-01-01T10:01:00Z'));
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(screen.getByTestId('player-countdown')).toHaveTextContent('00:15');
    mounted.unmount();
    render(<App />);
    expect(screen.getByTestId('player-countdown')).toHaveTextContent('00:15');
    fireEvent.click(screen.getByRole('button', { name: /Retomar treino/i }));
    act(() => { vi.advanceTimersByTime(1000); });
    expect(screen.getByTestId('player-countdown')).toHaveTextContent('00:14');
  });

  it('restores a completed hidden workout to the summary after reopening', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T10:00:00Z'));
    localStorage.setItem('treadmillpro.workouts.v1', JSON.stringify([{
      id: 'short', title: 'Curto', maxDurationMinutes: 5,
      blocks: [{ id: 'one', type: 'Tiro', speed: 10, durationMinutes: 0, durationSeconds: 10, incline: 0 }],
    }]));
    const first = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Iniciar Treino/i }));
    first.unmount();
    vi.setSystemTime(new Date('2026-01-01T10:01:00Z'));
    const reopened = render(<App />);
    expect(screen.getByText('Treino Concluído!')).toBeInTheDocument();
    expect(screen.getByText('Curto · 1 de 1 blocos executados')).toBeInTheDocument();
    reopened.unmount();
    render(<App />);
    expect(screen.getByText('Treino Concluído!')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Salvar no Histórico/i }));
    expect(screen.getByText('Histórico de Treinos')).toBeInTheDocument();
    expect(localStorage.getItem('treadmillpro.pendingSession.v1')).toBeNull();
  });

  it('creates, reuses, renames and deletes a custom phase without changing saved workouts', () => {
    const app = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Novo Treino/i }));
    fireEvent.change(screen.getByPlaceholderText('Ex: Pirâmide 30 min'), {
      target: { value: 'Treino com subida' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Nova fase' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Nome da nova fase' }), {
      target: { value: 'Subida leve' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar e adicionar' }));
    expect(screen.getByRole('heading', { name: 'Fases do Treino (4)' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Subida leve' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Salvar Treino/i })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Nova fase' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Nome da nova fase' }), {
      target: { value: 'subida LEVE' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar e adicionar' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Já existe uma fase com esse nome.');
    expect(screen.getByRole('heading', { name: 'Fases do Treino (4)' })).toBeInTheDocument();

    const customBlock = screen.getAllByRole('combobox').at(-1)?.closest('.block-editor-card');
    expect(customBlock).not.toBeNull();
    const numbers = customBlock!.querySelectorAll<HTMLInputElement>('input[type="number"]');
    fireEvent.change(numbers[0], { target: { value: '5' } });
    fireEvent.change(numbers[1], { target: { value: '1' } });
    fireEvent.change(numbers[3], { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: /Salvar Treino/i }));
    expect(JSON.parse(localStorage.getItem('treadmillpro.workouts.v1')!)[0].blocks[3].type).toBe('Subida leve');

    app.unmount();
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Novo Treino/i }));
    expect(screen.getByRole('button', { name: 'Subida leve' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Nova fase' }));
    fireEvent.click(screen.getByRole('button', { name: 'Editar fase Subida leve' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Novo nome de Subida leve' }), {
      target: { value: 'Subida forte' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Salvar nome' }));
    expect(screen.getByRole('button', { name: 'Subida forte' })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('treadmillpro.workouts.v1')!)[0].blocks[3].type).toBe('Subida leve');
    fireEvent.click(screen.getByRole('button', { name: 'Excluir fase Subida forte' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar exclusão' }));
    expect(screen.queryByRole('button', { name: 'Subida forte' })).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('treadmillpro.workouts.v1')!)[0].blocks[3].type).toBe('Subida leve');
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Editar Treino com subida' }));
    expect(screen.getAllByRole('combobox').at(-1)).toHaveValue('Subida leve');
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    fireEvent.click(screen.getAllByRole('button', { name: /Iniciar Treino/i })[0]);
    expect(screen.getByTestId('treadmill-player')).toBeInTheDocument();
  });
});
