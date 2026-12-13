import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SearchResults } from './SearchResults';

describe('SearchResults', () => {
  it('отображает индикатор загрузки при isLoading = true', () => {
    render(<SearchResults weather={null} unit="metric" isLoading={true} error={null} />);
    expect(screen.getByText(/загрузка данных о погоде/iu)).toBeInTheDocument();
  });

  it('отображает сообщение об ошибке, если передан error', () => {
    render(<SearchResults weather={null} unit="metric" isLoading={false} error="Ошибка сети" />);
    expect(screen.getByText('Ошибка сети')).toBeInTheDocument();
  });
});
