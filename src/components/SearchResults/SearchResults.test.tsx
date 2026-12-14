import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SearchResults } from './SearchResults';

describe('SearchResults', () => {
  it('отображает индикатор загрузки при isLoading = true', () => {
    render(<SearchResults result={null} isLoading={true} error={null} />);
    expect(screen.getByText(/загрузка данных о погоде/iu)).toBeInTheDocument();
  });

  it('отображает сообщение об ошибке, если передан error', () => {
    render(<SearchResults result={null} isLoading={false} error="Ошибка сети" />);
    expect(screen.getByText('Ошибка сети')).toBeInTheDocument();
  });

  it('отображает температуру и текстовое описание погоды при наличии result', () => {
    render(
      <SearchResults
        result={{
          name: 'Борисов',
          latitude: 54.22,
          longitude: 28.5,
          units: 'metric',
          weather: { temp: -3, code: 71, fetchedAt: 1700000000000 },
        }}
        isLoading={false}
        error={null}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Борисов' })).toBeInTheDocument();
    expect(screen.getByText('Температура: -3 °C')).toBeInTheDocument();
    expect(screen.getByText('Небольшой снег')).toBeInTheDocument();
  });
});
