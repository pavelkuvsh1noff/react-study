import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { SavedLocation } from '../../types/weather';
import { SavedLocations } from './SavedLocations';

const mockItem: SavedLocation = {
  id: '53.9_27.56',
  name: 'Минск',
  latitude: 53.9,
  longitude: 27.56,
  units: 'metric',
  status: 'success',
  weather: { temp: 4, code: 2, fetchedAt: 1700000000000 },
};

describe('SavedLocations', () => {
  it('не рендерит секцию, если список пуст', () => {
    const { container } = render(
      <SavedLocations items={[]} onRefresh={vi.fn()} onRemove={vi.fn()} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('отображает карточку и вызывает onRefresh и onRemove по клику на кнопки', async () => {
    const user = userEvent.setup();
    const onRefresh = vi.fn();
    const onRemove = vi.fn();

    render(<SavedLocations items={[mockItem]} onRefresh={onRefresh} onRemove={onRemove} />);

    expect(screen.getByText('Минск')).toBeInTheDocument();
    expect(screen.getByText('Температура: 4 °C')).toBeInTheDocument();
    expect(screen.getByText('Погода: Переменная облачность')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /обновить/iu }));
    expect(onRefresh).toHaveBeenCalledWith(mockItem);

    await user.click(screen.getByRole('button', { name: /удалить/iu }));
    expect(onRemove).toHaveBeenCalledWith('53.9_27.56');
  });

  it('блокирует кнопку обновления во время загрузки карточки', () => {
    const loadingItem: SavedLocation = { ...mockItem, status: 'loading' };
    render(<SavedLocations items={[loadingItem]} onRefresh={vi.fn()} onRemove={vi.fn()} />);

    const btn = screen.getByRole('button', { name: /обновление/iu });
    expect(btn).toBeDisabled();
  });
});
