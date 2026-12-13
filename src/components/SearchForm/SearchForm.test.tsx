import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchForm } from './SearchForm';

describe('SearchForm', () => {
  it('обрезает пробелы и вызывает onSearch с введённым городом', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const onUnitChange = vi.fn();

    render(<SearchForm unit="metric" onUnitChange={onUnitChange} onSearch={onSearch} />);

    await user.type(screen.getByPlaceholderText('Type city...'), '  Гродно  ');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('Гродно');
  });

  it('не вызывает onSearch, если введены только пробелы', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchForm unit="metric" onUnitChange={vi.fn()} onSearch={onSearch} />);

    await user.type(screen.getByPlaceholderText('Type city...'), '   ');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(onSearch).not.toHaveBeenCalled();
  });

  it('вызывает onUnitChange при переключении системы единиц', async () => {
    const user = userEvent.setup();
    const onUnitChange = vi.fn();

    render(<SearchForm unit="metric" onUnitChange={onUnitChange} onSearch={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: '°F, mph' }));
    expect(onUnitChange).toHaveBeenCalledWith('imperial');
  });
});
