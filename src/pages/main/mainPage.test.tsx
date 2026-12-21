import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MainPage } from './mainPage';
import * as api from '../../api/requestApi';

vi.mock('../../api/requestApi');

const mockResponse = {
  info: { count: 40, pages: 3, next: 'page=2', prev: null },
  results: [
    {
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive' as const,
      species: 'Human',
      type: '',
      gender: 'Male' as const,
      origin: { name: 'Earth (C-137)', url: '' },
      location: { name: 'Citadel of Ricks', url: '' },
      image: 'https://rickandmortyapi.com',
      episode: ['ep1', 'ep2'],
      url: '',
      created: '',
    },
    {
      id: 2,
      name: 'Morty Smith',
      status: 'Alive' as const,
      species: 'Human',
      type: '',
      gender: 'Male' as const,
      origin: { name: 'unknown', url: '' },
      location: { name: 'Citadel of Ricks', url: '' },
      image: 'https://rickandmortyapi.com',
      episode: ['ep1'],
      url: '',
      created: '',
    },
  ],
};

function renderMainPage(initialUrl = '/') {
  return render(
    <MemoryRouter initialEntries={[initialUrl]}>
      <Routes>
        <Route path="/" element={<MainPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('MainPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(api.getAllCharacters).mockResolvedValue(mockResponse);
  });

  it('показывает индикатор загрузки, затем рендерит список и пагинацию', async () => {
    renderMainPage('/');

    expect(screen.getByText('Загрузка персонажей...')).toBeInTheDocument();

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(screen.getByText('Morty Smith')).toBeInTheDocument();
    expect(screen.getByText('1 / 3')).toBeInTheDocument();
  });

  it('отображает ошибку при неудачном запросе', async () => {
    vi.mocked(api.getAllCharacters).mockRejectedValueOnce(new Error('404'));

    renderMainPage('/');

    expect(await screen.findByText('Ошибка: 404')).toBeInTheDocument();
  });

  it('фильтрует персонажей при отправке формы поиска и сбрасывает страницу на 1', async () => {
    const user = userEvent.setup();
    renderMainPage('/?page=3');

    await screen.findByText('Rick Sanchez');

    const input = screen.getByPlaceholderText('search...');
    await user.type(input, 'Rick');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(api.getAllCharacters).toHaveBeenLastCalledWith(1, 'Rick', expect.any(AbortSignal));
    expect(await screen.findByText('1 / 3')).toBeInTheDocument();
  });

  it('переключает страницы пагинации и сохраняет поисковый запрос', async () => {
    const user = userEvent.setup();
    renderMainPage('/?page=1&search=Rick');

    await screen.findByText('Rick Sanchez');

    const prevButton = screen.getByRole('button', { name: '◀' });
    const nextButton = screen.getByRole('button', { name: '▶' });

    expect(prevButton).toBeDisabled();
    expect(nextButton).toBeEnabled();

    await user.click(nextButton);

    expect(api.getAllCharacters).toHaveBeenLastCalledWith(2, 'Rick', expect.any(AbortSignal));
    expect(await screen.findByText('2 / 3')).toBeInTheDocument();
  });
});
