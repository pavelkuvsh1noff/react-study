import { test, expect } from '@playwright/test';

const mockPage1 = {
  info: { count: 40, pages: 2, next: 'https://rickandmortyapi.com', prev: null },
  results: [
    {
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      type: 'Scientist',
      gender: 'Male',
      origin: { name: 'Earth (C-137)', url: '' },
      location: { name: 'Citadel of Ricks', url: '' },
      image: 'https://rickandmortyapi.com',
      episode: ['ep1', 'ep2', 'ep3'],
      url: '',
      created: '',
    },
  ],
};

const mockPage2 = {
  info: { count: 40, pages: 2, next: null, prev: 'https://rickandmortyapi.com' },
  results: [
    {
      id: 2,
      name: 'Morty Smith',
      status: 'Alive',
      species: 'Human',
      type: '',
      gender: 'Male',
      origin: { name: 'unknown', url: '' },
      location: { name: 'Citadel of Ricks', url: '' },
      image: 'https://rickandmortyapi.com',
      episode: ['ep1'],
      url: '',
      created: '',
    },
  ],
};

test.describe('Rick and Morty Catalog E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/*.jpeg', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'image/jpeg',
        body: Buffer.from(''),
      });
    });

    await page.route('**/api/character/?*', async (route) => {
      const url = new URL(route.request().url());
      const pageParam = url.searchParams.get('page');
      const nameParam = url.searchParams.get('name');

      if (nameParam) {
        await route.fulfill({
          json: {
            info: { count: 1, pages: 1, next: null, prev: null },
            results: [mockPage1.results[0]],
          },
        });
        return;
      }

      if (pageParam === '2') {
        await route.fulfill({ json: mockPage2 });
        return;
      }

      await route.fulfill({ json: mockPage1 });
    });

    await page.route('**/api/character/1', async (route) => {
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 150);
      });
      await route.fulfill({ json: mockPage1.results[0] });
    });
  });

  test('1. Пагинация списка и обновление URL', async ({ page }) => {
    await page.goto('./');

    await expect(page.getByText('Rick Sanchez')).toBeVisible();
    await expect(page.getByText('1 / 2')).toBeVisible();

    const prevButton = page.getByRole('button', { name: '◀' });
    const nextButton = page.getByRole('button', { name: '▶' });

    await expect(prevButton).toBeDisabled();
    await nextButton.click();

    await expect(page).toHaveURL(/\/react-study\/routing\/\?page=2$/u);
    await expect(page.getByText('Morty Smith')).toBeVisible();
    await expect(page.getByText('2 / 2')).toBeVisible();
  });

  test('2. Открытие, загрузка и закрытие подробной карточки', async ({ page }) => {
    await page.goto('./?page=1');

    await expect(page.locator('.detailed_character')).toBeHidden();

    await page.getByRole('link', { name: /rick sanchez/iu }).click();

    await expect(page).toHaveURL(/\/react-study\/routing\/character\/1\?page=1$/u);
    await expect(page.getByText('Загрузка персонажа...')).toBeVisible();

    await expect(page.getByText('Scientist')).toBeVisible();
    await expect(page.getByText(/total episodes:/iu)).toHaveText('Total episodes: 3');

    await page.getByRole('button', { name: '×' }).click();

    await expect(page).toHaveURL(/\/react-study\/routing\/\?page=1$/u);
    await expect(page.locator('.detailed_character')).toBeHidden();
  });

  test('3. Поиск персонажей со сбросом страницы на 1', async ({ page }) => {
    await page.goto('./?page=2');
    await expect(page.getByText('Morty Smith')).toBeVisible();

    await page.getByPlaceholder('search...').fill('Rick');
    await page.getByRole('button', { name: 'Search' }).click();

    await expect(page).toHaveURL(/\/react-study\/routing\/\?page=1&search=Rick$/u);
    await expect(page.getByText('Rick Sanchez')).toBeVisible();
  });

  test('4. Отображение страницы 404 на несуществующем адресе', async ({ page }) => {
    await page.goto('non-existent-route');

    await expect(
      page.getByRole('heading', { name: /sorry, we can.*find this page/iu }),
    ).toBeVisible();
  });
});
