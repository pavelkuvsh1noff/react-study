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

describe('App (интеграционные тесты с моками API)', () => {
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
          current: {
            time: '2026-12-13T21:00',
            temperature_2m: -2.5,
            wind_speed_10m: 4.1,
          },
          current_units: {
            temperature_2m: '°C',
            wind_speed_10m: 'm/s',
          },
        }),
      );

    render(<App />);

    expect(screen.getByText(/введите название города/iu)).toBeInTheDocument();

    const input = screen.getByPlaceholderText('Type city...');
    const submitBtn = screen.getByRole('button', { name: /search/iu });

    await user.type(input, 'Борисов');
    await user.click(submitBtn);

    expect(await screen.findByRole('heading', { name: 'Борисов' })).toBeInTheDocument();
    expect(screen.getByText(/Температура: -2.5 °C/u)).toBeInTheDocument();
    expect(screen.getByText(/Ветер: 4.1 м\/с/u)).toBeInTheDocument();

    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(String(fetchSpy.mock.calls[0][0])).toContain(
      'name=%D0%91%D0%BE%D1%80%D0%B8%D1%81%D0%BE%D0%B2',
    );
    expect(String(fetchSpy.mock.calls[1][0])).toContain('wind_speed_unit=ms');
  });

  it('перезапрашивает погоду в имперской системе при клике на °F, mph', async () => {
    const user = userEvent.setup();

    fetchSpy
      .mockResolvedValueOnce(
        mockJsonResponse({
          results: [{ latitude: 53.9, longitude: 27.56, name: 'Минск' }],
        }),
      )
      .mockResolvedValueOnce(
        mockJsonResponse({
          current: { time: '2026-12-13T21:00', temperature_2m: 0, wind_speed_10m: 3 },
          current_units: { temperature_2m: '°C', wind_speed_10m: 'm/s' },
        }),
      );

    render(<App />);

    await user.type(screen.getByPlaceholderText('Type city...'), 'Минск');
    await user.click(screen.getByRole('button', { name: /search/iu }));
    await screen.findByRole('heading', { name: 'Минск' });

    fetchSpy
      .mockResolvedValueOnce(
        mockJsonResponse({
          results: [{ latitude: 53.9, longitude: 27.56, name: 'Минск' }],
        }),
      )
      .mockResolvedValueOnce(
        mockJsonResponse({
          current: { time: '2026-12-13T21:00', temperature_2m: 32, wind_speed_10m: 6.7 },
          current_units: { temperature_2m: '°F', wind_speed_10m: 'mp/h' },
        }),
      );

    await user.click(screen.getByRole('button', { name: '°F, mph' }));

    expect(await screen.findByText(/Температура: 32 °F/u)).toBeInTheDocument();
    expect(screen.getByText(/Ветер: 6.7 mph/u)).toBeInTheDocument();

    const lastUrl = String(fetchSpy.mock.calls[3][0]);
    expect(lastUrl).toContain('temperature_unit=fahrenheit');
    expect(lastUrl).toContain('wind_speed_unit=mph');
  });

  it('показывает сообщение "Город не найден", если геокодинг вернул пустой массив', async () => {
    const user = userEvent.setup();

    fetchSpy.mockResolvedValueOnce(mockJsonResponse({ results: [] }));

    render(<App />);

    await user.type(screen.getByPlaceholderText('Type city...'), 'НесуществующийГород');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByText('Город не найден')).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('перехватывает ошибку рендера через ErrorBoundary и восстанавливает работу по кнопке сброса', async () => {
    const user = userEvent.setup();
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<App />);

    await user.click(screen.getByRole('button', { name: /симулировать ошибку рендера/iu }));

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText(/тестовая ошибка рендера/iu)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /сбросить и восстановить/iu }));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText(/введите название города/iu)).toBeInTheDocument();

    consoleErrorSpy.mockRestore();
  });
});
