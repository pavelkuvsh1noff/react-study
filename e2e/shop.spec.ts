import { test, expect } from '@playwright/test';

const MOCK_API_PRODUCTS = [
  {
    id: 1,
    title: 'Test Backpack',
    price: 50,
    description: 'Durable backpack',
    category: "men's clothing",
    image: 'https://fakestoreapi.com',
    rating: { rate: 4.5, count: 10 },
  },
  {
    id: 2,
    title: 'Test T-Shirt',
    price: 25,
    description: 'Cotton t-shirt',
    category: "men's clothing",
    image: 'https://fakestoreapi.com',
    rating: { rate: 4.1, count: 20 },
  },
];

test.describe('Mini Shop E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/products*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_API_PRODUCTS),
      });
    });

    await page.goto('/');
  });

  test('adds items, changes quantity with + and -, removes item, and toggles theme', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Add Test Backpack to cart' }).click();
    await page.getByRole('button', { name: 'Add Test T-Shirt to cart' }).click();

    const cartButton = page.getByRole('button', { name: 'Open cart, items: 2' });
    await expect(cartButton).toBeVisible();

    await cartButton.click();
    const dialog = page.getByRole('dialog', { name: 'Cart' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Total: $75.00')).toBeVisible();

    await dialog.getByRole('button', { name: 'Increase quantity of Test Backpack' }).click();
    await expect(dialog.getByText('Total: $125.00')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Open cart, items: 3' })).toBeVisible();

    await dialog.getByRole('button', { name: 'Decrease quantity of Test Backpack' }).click();
    await expect(dialog.getByText('Total: $75.00')).toBeVisible();

    await dialog.getByRole('button', { name: 'Remove Test T-Shirt from cart' }).click();
    await expect(dialog.getByText('Total: $50.00')).toBeVisible();

    await dialog.getByRole('button', { name: 'Close cart' }).focus();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('persists cart across navigation and page reload', async ({ page }) => {
    await page.getByRole('button', { name: 'Add Test Backpack to cart' }).click();
    await expect(page.getByRole('button', { name: 'Open cart, items: 1' })).toBeVisible();

    await page.goto('about:blank');
    await page.goBack();

    await expect(page.getByRole('button', { name: 'Open cart, items: 1' })).toBeVisible();

    await page.reload();

    const cartButton = page.getByRole('button', { name: 'Open cart, items: 1' });
    await expect(cartButton).toBeVisible();

    await cartButton.click();
    const dialog = page.getByRole('dialog', { name: 'Cart' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Test Backpack')).toBeVisible();
    await expect(dialog.getByText('Total: $50.00')).toBeVisible();
  });
});
