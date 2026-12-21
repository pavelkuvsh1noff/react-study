import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MainPage } from '../../pages/main/mainPage';
import { DetailedCharacter } from './detailedCharacter';
import * as api from '../../api/requestApi';

vi.mock('../../api/requestApi');

const mockCharacter = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive' as const,
  species: 'Human',
  type: 'Scientist',
  gender: 'Male' as const,
  origin: { name: 'Earth (C-137)', url: '' },
  location: { name: 'Citadel of Ricks', url: '' },
  image: 'https://rickandmortyapi.com',
  episode: ['ep1', 'ep2', 'ep3'],
  url: '',
  created: '',
};

describe('DetailedCharacter (Master-Detail через Outlet)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(api.getAllCharacters).mockResolvedValue({
      info: { count: 1, pages: 1, next: null, prev: null },
      results: [mockCharacter],
    });
    vi.mocked(api.getCharacter).mockResolvedValue(mockCharacter);
  });

  it('открывает подробную карточку по клику и закрывает по кнопке ×', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/?page=2&search=Rick']}>
        <Routes>
          <Route path="/" element={<MainPage />}>
            <Route path="character/:id" element={<DetailedCharacter />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.queryByText(/total episodes:/iu)).not.toBeInTheDocument();

    const cardLink = await screen.findByRole('link', { name: /rick sanchez/iu });
    await user.click(cardLink);

    expect(api.getCharacter).toHaveBeenCalledWith('1', expect.any(AbortSignal));
    expect(await screen.findByText('Scientist')).toBeInTheDocument();
    expect(screen.getByText(/total episodes:/iu)).toHaveTextContent('Total episodes: 3');

    await user.click(screen.getByRole('button', { name: '×' }));

    await waitFor(() => {
      expect(screen.queryByText(/total episodes:/iu)).not.toBeInTheDocument();
    });
    expect(screen.getByDisplayValue('Rick')).toBeInTheDocument();
  });

  it('показывает сообщение об ошибке при неверном ID персонажа', async () => {
    vi.mocked(api.getCharacter).mockRejectedValueOnce(new Error('404'));

    render(
      <MemoryRouter initialEntries={['/character/9999']}>
        <Routes>
          <Route path="/" element={<MainPage />}>
            <Route path="character/:id" element={<DetailedCharacter />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Загрузка персонажа...')).toBeInTheDocument();
    expect(await screen.findByText('Ошибка: 404')).toBeInTheDocument();
  });
});
