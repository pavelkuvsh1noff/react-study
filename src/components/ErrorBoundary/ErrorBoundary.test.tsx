import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

function BrokenComponent({
  message,
  shouldThrow = true,
}: {
  message?: string;
  shouldThrow?: boolean;
}) {
  if (shouldThrow) {
    throw new Error(message);
  }
  return null;
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('рендерит дочерние элементы, если ошибок нет', () => {
    render(
      <ErrorBoundary>
        <p>Всё работает</p>
      </ErrorBoundary>,
    );

    expect(screen.getByText('Всё работает')).toBeInTheDocument();
  });

  it('показывает запасной UI с текстом ошибки при сбое дочернего компонента', () => {
    render(
      <ErrorBoundary>
        <BrokenComponent message="Сбой в компоненте" />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Что-то пошло не так')).toBeInTheDocument();
    expect(screen.getByText('Сбой в компоненте')).toBeInTheDocument();
  });

  it('выводит запасной текст, если ошибка выброшена без сообщения', () => {
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Неизвестная ошибка рендера')).toBeInTheDocument();
  });

  it('вызывает onReset и сбрасывает состояние ошибки при клике на кнопку', async () => {
    const user = userEvent.setup();
    const onReset = vi.fn();

    render(
      <ErrorBoundary onReset={onReset}>
        <BrokenComponent message="Ошибка" />
      </ErrorBoundary>,
    );

    await user.click(screen.getByRole('button', { name: /сбросить и восстановить/iu }));

    expect(onReset).toHaveBeenCalledTimes(1);
  });
});
