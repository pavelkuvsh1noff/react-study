import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, it, expect, vi } from 'vitest';
import { App } from '../App';

vi.mock('../api/requestApi', () => ({
  getAllCharacters: vi.fn().mockResolvedValue({
    info: { count: 1, pages: 1, next: null, prev: null },
    results: [
      {
        id: 1,
        name: 'Rick Sanchez',
        status: 'Alive',
        species: 'Human',
        type: '',
        gender: 'Male',
        origin: { name: 'Earth', url: '' },
        location: { name: 'Citadel', url: '' },
        image: 'https://rickandmortyapi.com',
        episode: [],
        url: '',
        created: '',
      },
    ],
  }),
  getCharacter: vi.fn(),
}));

describe('App и AppRouter', () => {
  it('переходит на страницу About при клике в меню', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    // Ждём окончания загрузки главной страницы
    await screen.findByText('Rick Sanchez');

    const homeLink = screen.getByRole('link', { name: /home/iu });
    const aboutLink = screen.getByRole('link', { name: /about/iu });

    expect(homeLink).toHaveClass('active');

    await user.click(aboutLink);

    expect(aboutLink).toHaveClass('active');
    expect(homeLink).not.toHaveClass('active');
  });

  it('показывает страницу 404 на несуществующем адресе и возвращает на главную через Home', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/unknown-route']}>
        <App />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: /sorry, we can.*find this page/iu }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /home/iu }));
    expect(await screen.findByPlaceholderText('search...')).toBeInTheDocument();
  });
});
