import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Footer } from './footer';

describe('Footer', () => {
  it('renders author link, copyright year, and course link', () => {
    render(<Footer />);

    expect(screen.getByText('©2026')).toBeInTheDocument();

    const githubLink = screen.getByRole('link', { name: 'pavelkuvsh1noff' });
    expect(githubLink).toHaveAttribute('href', 'https://github.com/pavelkuvsh1noff');
    expect(githubLink).toHaveAttribute('target', '_blank');
    expect(githubLink).toHaveAttribute('rel', 'noopener noreferrer');

    const courseLink = screen.getByRole('link', {
      name: 'RS School React Course',
    });
    expect(courseLink).toHaveAttribute('href', 'https://rs.school/courses/reactjs');
    expect(courseLink).toHaveAttribute('target', '_blank');
    expect(courseLink).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
