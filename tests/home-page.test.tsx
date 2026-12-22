import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import HomePage from '../app/page';

afterEach(() => {
  cleanup();
});

describe('US-01 — Public home page', () => {
  it('Given a visitor, When opening the home page, Then it displays the main heading', () => {
    // Setup
    // No additional data is required.

    // Action
    render(<HomePage />);

    // Assertion
    expect(screen.getByRole('heading', { name: /Déléguez facilement les tâches/i })).toBeTruthy();
  });

  it('Given a visitor, When opening the home page, Then it displays the task delegation link', () => {
    // Setup
    render(<HomePage />);

    // Action
    const links = screen.getAllByRole('link', { name: 'Déléguer une tâche' });
    const link = links.find((item) => item.getAttribute('href') === '/delegate');

    // Assertion
    expect(link).toBeTruthy();
  });

  it('Given a visitor, When opening the home page, Then it displays the task search link', () => {
    // Setup
    render(<HomePage />);

    // Action
    const link = screen.getAllByRole('link', { name: 'Trouver une tâche' })[0];

    // Assertion
    expect(link.getAttribute('href')).toBe('/tasks');
  });

  it('Given a visitor, When viewing the benefits section, Then it displays the three main benefits', () => {
    // Setup
    render(<HomePage />);

    // Action
    const headings = screen.getAllByRole('heading', { level: 3 });

    // Assertion
    expect(headings.length).toBeGreaterThanOrEqual(3);
  });

  it('Given a visitor, When viewing the testimonials, Then it displays both testimonials', () => {
    // Setup
    render(<HomePage />);

    // Action
    const first = screen.getByText('Marc Tayson');
    const second = screen.getByText('Ella TOKO');

    // Assertion
    expect(first && second).toBeTruthy();
  });

  it('Given a visitor, When viewing the testimonials, Then it displays the testimonial navigation buttons', () => {
    // Setup
    render(<HomePage />);

    // Action
    const previous = screen.getByRole('button', { name: 'Témoignage précédent' });
    const next = screen.getByRole('button', { name: 'Témoignage suivant' });

    // Assertion
    expect(previous && next).toBeTruthy();
  });
});
