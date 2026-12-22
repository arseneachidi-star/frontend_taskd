import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { Empty, ErrorBox, Loading } from '../components/StateMessage';

afterEach(() => {
  cleanup();
});

describe('TECH-05 — State messages', () => {
  it('Given no custom text, When rendering Loading, Then it displays the default message', () => {
    // Setup
    // No custom text is provided.

    // Action
    render(<Loading />);

    // Assertion
    expect(screen.getByText('Chargement…')).toBeTruthy();
  });

  it('Given a custom text, When rendering Loading, Then it displays that text', () => {
    // Setup
    const message = 'Chargement des tâches...';

    // Action
    render(<Loading text={message} />);

    // Assertion
    expect(screen.getByText(message)).toBeTruthy();
  });

  it('Given an error message, When rendering ErrorBox, Then it displays the message', () => {
    // Setup
    const message = 'Une erreur est survenue';

    // Action
    render(<ErrorBox message={message} />);

    // Assertion
    expect(screen.getByText(message)).toBeTruthy();
  });

  it('Given an empty message, When rendering ErrorBox, Then it displays nothing', () => {
    // Setup
    const message = '';

    // Action
    const { container } = render(<ErrorBox message={message} />);

    // Assertion
    expect(container.firstChild).toBeNull();
  });

  it('Given an empty-state text, When rendering Empty, Then it displays that text', () => {
    // Setup
    const message = 'Aucune tâche disponible';

    // Action
    render(<Empty text={message} />);

    // Assertion
    expect(screen.getByText(message)).toBeTruthy();
  });
});
