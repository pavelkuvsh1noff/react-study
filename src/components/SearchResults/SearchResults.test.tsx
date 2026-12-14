import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchResults } from './SearchResults';

const mockResult = {
  name: 'Борисов',
  latitude: 54.22,
  longitude: 28.5,
  units: 'metric' as const,
  weather: { temp: -3, code: 71, fetchedAt: 1700000000000 },
};

describe('SearchResults', () => {
  it('отображает индикатор загрузки при isLoading = true', () => {
    render(
      <SearchResults
        result={null}
        isLoading={true}
        error={null}
        isSaved={false}
        onSave={vi.fn()}
      />,
    );
    expect(screen.getByText(/загрузка данных о погоде/iu)).toBeInTheDocument();
  });

  it('отображает сообщение об ошибке, если передан error', () => {
    render(
      <SearchResults
        result={null}
        isLoading={false}
        error="Ошибка сети"
        isSaved={false}
        onSave={vi.fn()}
      />,
    );
    expect(screen.getByText('Ошибка сети')).toBeInTheDocument();
  });

  it('отображает данные погоды и вызывает onSave при клике на кнопку сохранения', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();

    render(
      <SearchResults
        result={mockResult}
        isLoading={false}
        error={null}
        isSaved={false}
        onSave={onSave}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Борисов' })).toBeInTheDocument();
    expect(screen.getByText('Температура: -3 °C')).toBeInTheDocument();
    expect(screen.getByText('Погода: Небольшой снег')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /сохранить/iu }));
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it('меняет текст кнопки, если город уже сохранён', () => {
    render(
      <SearchResults
        result={mockResult}
        isLoading={false}
        error={null}
        isSaved={true}
        onSave={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: /обновить в сохранённых/iu })).toBeInTheDocument();
  });
});
