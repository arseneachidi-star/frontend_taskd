import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import DelegateLandingPage from '../app/delegate/page';

afterEach(() => {
  cleanup();
});

describe('US-04 — Delegate landing page', () => {
  it('Given a visitor, When opening the delegate page, Then it displays the main heading', () => {
    // Setup
    // No additional data is required.
    // Action
    render(<DelegateLandingPage />);
    // Assertion


    expect(
      screen.getByRole('heading', {
        name: 'Déléguez vos tâches, restez productif',
      }),
    ).toBeTruthy();
  });

  it('Given a visitor, When opening the delegate page, Then it displays the presentation text', () => {
    // Setup
    // No additional data is required.
    // Action
    render(<DelegateLandingPage />);
    // Assertion


    expect(
      screen.getByText(/Publiez votre offre en quelques minutes/i),
    ).toBeTruthy();
  });

  it('Given a visitor, When viewing the call to action, Then it links to offer creation', () => {
    // Setup
    render(<DelegateLandingPage />);
    // Action
    const link = screen.getByRole('link', { name: 'Créer une offre' });
    // Assertion


    expect(link.getAttribute('href')).toBe('/offers/create');
  });

  it('Given a visitor, When viewing the hero section, Then it displays the delegation illustration', () => {
    // Setup
    render(<DelegateLandingPage />);
    // Action
    const illustration = screen.getByRole('img', {
      name: 'Illustration délégation de tâches TaskD',
    });
    // Assertion


    expect(illustration).toBeTruthy();
  });

  it('Given a visitor, When opening the delegate page, Then it displays the footer', () => {
    // Setup
    render(<DelegateLandingPage />);
    // Action
    const footer = screen.getByRole('contentinfo');
    // Assertion


    expect(footer).toBeTruthy();
  });
});
