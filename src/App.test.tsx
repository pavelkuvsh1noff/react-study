import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

function mockJsonResponse(data: unknown): Response {
  return {
    ok: true,
    json: () => Promise.resolve(data),
  } as Response;
}

describe('App — успешный поиск и смена единиц измерения', () => {
  let fetchSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    fetchSpy = vi.spyOn(globalThis, 'fetch');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('загружает и отображает погоду при вводе города и отправке формы', async () => {
    const user = userEvent.setup();

    fetchSpy
      .mockResolvedValueOnce(
        mockJsonResponse({
          results: [{ latitude: 54.2279, longitude: 28.505, name: 'Борисов' }],
        }),
      )
      .mockResolvedValueOnce(
        mockJsonResponse({
          current: { time: '2026-12-14T13:00', temperature_2m: -2.5, weather_code: 71 },
          current_units: { temperature_2m: '°C', weather_code: 'wmo code' },
        }),
      );

    render(<App />);

    expect(screen.getByText(/введите название города/iu)).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('Введи город...'), 'Борисов');
    await user.click(screen.getByRole('button', { name: /поиск/iu }));

    expect(await screen.findByRole('heading', { name: 'Борисов' })).toBeInTheDocument();
    expect(screen.getByText('Температура: -2.5 °C')).toBeInTheDocument();
    expect(screen.getByText('Погода: Небольшой снег')).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('перезапрашивает погоду в имперской системе при клике на °F', async () => {
    const user = userEvent.setup();

    fetchSpy
      .mockResolvedValueOnce(
        mockJsonResponse({ results: [{ latitude: 53.9, longitude: 27.56, name: 'Минск' }] }),
      )
      .mockResolvedValueOnce(
        mockJsonResponse({
          current: { time: '2026-12-14T13:00', temperature_2m: 0, weather_code: 0 },
          current_units: { temperature_2m: '°C', weather_code: 'wmo code' },
        }),
      );

    render(<App />);

    await user.type(screen.getByPlaceholderText('Введи город...'), 'Минск');
    await user.click(screen.getByRole('button', { name: /поиск/iu }));
    await screen.findByRole('heading', { name: 'Минск' });

    fetchSpy
      .mockResolvedValueOnce(
        mockJsonResponse({ results: [{ latitude: 53.9, longitude: 27.56, name: 'Минск' }] }),
      )
      .mockResolvedValueOnce(
        mockJsonResponse({
          current: { time: '2026-12-14T13:00', temperature_2m: 32, weather_code: 0 },
          current_units: { temperature_2m: '°F', weather_code: 'wmo code' },
        }),
      );

    await user.click(screen.getByRole('button', { name: '°F' }));

    expect(await screen.findByText('Температура: 32 °F')).toBeInTheDocument();
    expect(screen.getByText('Погода: Ясно')).toBeInTheDocument();
    expect(String(fetchSpy.mock.calls[3][0])).toContain('temperature_unit=fahrenheit');
  });
});

describe('App — обработка ошибок и ErrorBoundary', () => {
  let fetchSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    fetchSpy = vi.spyOn(globalThis, 'fetch');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('показывает сообщение "Город не найден", если геокодинг вернул пустой массив', async () => {
    const user = userEvent.setup();
    fetchSpy.mockResolvedValueOnce(mockJsonResponse({ results: [] }));

    render(<App />);

    await user.type(screen.getByPlaceholderText('Введи город...'), 'НесуществующийГород');
    await user.click(screen.getByRole('button', { name: /поиск/iu }));

    expect(await screen.findByText('Город не найден')).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('перехватывает ошибку рендера через ErrorBoundary и восстанавливает работу по кнопке сброса', async () => {
    const user = userEvent.setup();
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<App />);

    await user.click(screen.getByRole('button', { name: /boundary error/iu }));

    expect(screen.getByText('Что-то пошло не так')).toBeInTheDocument();
    expect(screen.getByText(/тестовая ошибка рендера/iu)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /clear error/iu }));

    expect(screen.queryByText('Что-то пошло не так')).not.toBeInTheDocument();
    expect(screen.getByText(/введите название города/iu)).toBeInTheDocument();

    consoleErrorSpy.mockRestore();
  });
});

describe('App — работа со списком сохранённых городов', () => {
  let fetchSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    fetchSpy = vi.spyOn(globalThis, 'fetch');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('сохраняет город, обновляет его погоду по кнопке и удаляет из списка', async () => {
    const user = userEvent.setup();

    fetchSpy
      .mockResolvedValueOnce(
        mockJsonResponse({ results: [{ latitude: 54.22, longitude: 28.5, name: 'Борисов' }] }),
      )
      .mockResolvedValueOnce(
        mockJsonResponse({
          current: { time: '2026-12-14T19:00', temperature_2m: -2, weather_code: 71 },
          current_units: { temperature_2m: '°C', weather_code: 'wmo code' },
        }),
      );

    render(<App />);

    await user.type(screen.getByPlaceholderText('Введи город...'), 'Борисов');
    await user.click(screen.getByRole('button', { name: /поиск/iu }));
    await screen.findByRole('heading', { name: 'Борисов' });

    await user.click(screen.getByRole('button', { name: /сохранить/iu }));
    expect(screen.getByRole('heading', { name: /сохранённые города/iu })).toBeInTheDocument();

    fetchSpy.mockResolvedValueOnce(
      mockJsonResponse({
        current: { time: '2026-12-14T20:00', temperature_2m: 3, weather_code: 0 },
        current_units: { temperature_2m: '°C', weather_code: 'wmo code' },
      }),
    );

    await user.click(screen.getByRole('button', { name: /^обновить$/iu }));
    expect(await screen.findByText('Температура: 3 °C')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /удалить/iu }));
    expect(screen.queryByRole('heading', { name: /сохранённые города/iu })).not.toBeInTheDocument();
  });
});
