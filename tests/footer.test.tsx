import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { Footer } from '../components/Footer';

afterEach(() => {
  cleanup();
});

describe('TECH-06 — Footer component', () => {
  it('Given the footer component, When rendering it, Then it displays the footer element', () => {
    // Setup
    render(<Footer />);

    // Action
    const footer = screen.getByRole('contentinfo');

    // Assertion
    expect(footer).toBeTruthy();
  });

  it('Given the footer component, When rendering it, Then it displays the TaskD logo', () => {
    // Setup
    render(<Footer />);

    // Action
    const logo = screen.getByRole('link', { name: 'TaskD Accueil' });

    // Assertion
    expect(logo.textContent).toBe('TaskD');
  });

  it('Given the footer component, When rendering it, Then it displays the Facebook link', () => {
    // Setup
    render(<Footer />);

    // Action
    const link = screen.getByRole('link', { name: 'Facebook' });

    // Assertion
    expect(link.getAttribute('href')).toBe('#facebook');
  });

  it('Given the footer component, When rendering it, Then it displays the LinkedIn link', () => {
    // Setup
    render(<Footer />);

    // Action
    const link = screen.getByRole('link', { name: 'LinkedIn' });

    // Assertion
    expect(link.getAttribute('href')).toBe('#linkedin');
  });

  it('Given the footer component, When rendering it, Then it displays the Twitter link', () => {
    // Setup
    render(<Footer />);

    // Action
    const link = screen.getByRole('link', { name: 'Twitter' });

    // Assertion
    expect(link.getAttribute('href')).toBe('#twitter');
  });

  it('Given the footer component, When rendering it, Then it displays the about section', () => {
    // Setup
    render(<Footer />);

    // Action
    const heading = screen.getByRole('heading', { name: 'A propos' });

    // Assertion
    expect(heading).toBeTruthy();
  });

  it('Given the footer component, When rendering it, Then it displays the terms section', () => {
    // Setup
    render(<Footer />);

    // Action
    const heading = screen.getByRole('heading', { name: 'Termes' });

    // Assertion
    expect(heading).toBeTruthy();
  });

  it('Given the footer component, When rendering it, Then it displays the partners section', () => {
    // Setup
    render(<Footer />);

    // Action
    const heading = screen.getByRole('heading', { name: 'Partenaires' });

    // Assertion
    expect(heading).toBeTruthy();
  });

  it('Given the footer component, When rendering it, Then it displays all four partners', () => {
    // Setup
    render(<Footer />);

    // Action
    const footer = screen.getByRole('contentinfo');

    // Assertion
    expect(
      ['MTN', 'Google', 'Alibaba', 'Amazone'].every((partner) =>
        within(footer).getByText(partner),
      ),
    ).toBe(true);
  });

  it('Given the footer component, When rendering it, Then it displays the copyright notice', () => {
    // Setup
    render(<Footer />);

    // Action
    const footer = screen.getByRole('contentinfo');

    // Assertion
    expect(
      within(footer).getByText('Student, Copyright 2022 - Tout droits réservés'),
    ).toBeTruthy();
  });
});
