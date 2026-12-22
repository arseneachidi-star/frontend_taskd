import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { Logo } from '../components/Logo';

afterEach(() => {
  cleanup();
});

describe('TECH-05 — Logo component', () => {
  it('Given no variant, When rendering the logo, Then it displays TaskD', () => {
    // Setup
    // No variant is provided.

    // Action
    render(<Logo />);

    // Assertion
    expect(screen.getByRole('link').textContent).toBe('TaskD');
  });

  it('Given no variant, When rendering the logo, Then it uses the blue color', () => {
    // Setup
    // No variant is provided.

    // Action
    render(<Logo />);

    // Assertion
    expect(screen.getByRole('link').classList.contains('text-[#0091EA]')).toBe(true);
  });

  it('Given the blue variant, When rendering the logo, Then it uses the blue color', () => {
    // Setup
    const variant = 'blue';

    // Action
    render(<Logo variant={variant} />);

    // Assertion
    expect(screen.getByRole('link').classList.contains('text-[#0091EA]')).toBe(true);
  });

  it('Given the white variant, When rendering the logo, Then it uses the white color', () => {
    // Setup
    const variant = 'white';

    // Action
    render(<Logo variant={variant} />);

    // Assertion
    expect(screen.getByRole('link').classList.contains('text-white')).toBe(true);
  });

  it('Given a rendered logo, When checking its destination, Then it links to the home page', () => {
    // Setup
    render(<Logo />);

    // Action
    const link = screen.getByRole('link');

    // Assertion
    expect(link.getAttribute('href')).toBe('/');
  });

  it('Given a rendered logo, When checking accessibility, Then it has an accessible label', () => {
    // Setup
    render(<Logo />);

    // Action
    const link = screen.getByRole('link');

    // Assertion
    expect(link.getAttribute('aria-label')).toBe('TaskD Accueil');
  });
});
