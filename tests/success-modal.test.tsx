import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { SuccessModal } from '../components/SuccessModal';

afterEach(() => {
  cleanup();
});

describe('TECH-07 — Success modal', () => {
  it('Given a closed modal, When rendering it, Then it displays nothing', () => {
    // Setup
    const props = {
      open: false,
      icon: 'check' as const,
      title: 'Succès',
      description: 'Opération réussie',
      actions: [],
    };

    // Action
    const { container } = render(<SuccessModal {...props} />);

    // Assertion
    expect(container.firstChild).toBeNull();
  });

  it('Given an open modal, When rendering it, Then it displays its title and description', () => {
    // Setup
    const props = {
      open: true,
      icon: 'check' as const,
      title: 'Félicitations',
      description: 'Votre tâche est terminée',
      actions: [],
    };

    // Action
    render(<SuccessModal {...props} />);

    // Assertion
    expect(screen.getByText('Félicitations')).toBeTruthy();
  });

  it('Given the medal icon, When rendering the modal, Then it displays the medal number', () => {
    // Setup
    const props = {
      open: true,
      icon: 'medal' as const,
      title: 'Bravo',
      description: 'Réussite',
      actions: [],
    };

    // Action
    render(<SuccessModal {...props} />);

    // Assertion
    expect(screen.getByText('1')).toBeTruthy();
  });

  it('Given the check icon, When rendering the modal, Then it displays the check symbol', () => {
    // Setup
    const props = {
      open: true,
      icon: 'check' as const,
      title: 'Bravo',
      description: 'Réussite',
      actions: [],
    };

    // Action
    render(<SuccessModal {...props} />);

    // Assertion
    expect(screen.getByText('✓')).toBeTruthy();
  });

  it('Given the quiz icon, When rendering the modal, Then it displays the quiz label', () => {
    // Setup
    const props = {
      open: true,
      icon: 'quiz' as const,
      title: 'Quiz terminé',
      description: 'Résultat disponible',
      actions: [],
    };

    // Action
    render(<SuccessModal {...props} />);

    // Assertion
    expect(screen.getByText('QUIZ')).toBeTruthy();
  });

  it('Given a primary action, When rendering the modal, Then it displays the action button', () => {
    // Setup
    const props = {
      open: true,
      icon: 'check' as const,
      title: 'Succès',
      description: 'Terminé',
      actions: [{ label: 'Continuer', onClick: vi.fn(), variant: 'primary' as const }],
    };

    // Action
    render(<SuccessModal {...props} />);

    // Assertion
    expect(screen.getByRole('button', { name: 'Continuer' })).toBeTruthy();
  });

  it('Given a secondary action, When rendering the modal, Then it applies the secondary style', () => {
    // Setup
    const props = {
      open: true,
      icon: 'check' as const,
      title: 'Succès',
      description: 'Terminé',
      actions: [{ label: 'Retour', onClick: vi.fn(), variant: 'secondary' as const }],
    };

    // Action
    render(<SuccessModal {...props} />);

    // Assertion
    expect(screen.getByRole('button', { name: 'Retour' }).className).toContain('bg-[#1D547A]');
  });

  it('Given an outline action, When rendering the modal, Then it applies the outline style', () => {
    // Setup
    const props = {
      open: true,
      icon: 'check' as const,
      title: 'Succès',
      description: 'Terminé',
      actions: [{ label: 'Fermer', onClick: vi.fn(), variant: 'outline' as const }],
    };

    // Action
    render(<SuccessModal {...props} />);

    // Assertion
    expect(screen.getByRole('button', { name: 'Fermer' }).className).toContain('border-[#0091EA]/60');
  });

  it('Given an action button, When clicking it, Then it calls its callback', () => {
    // Setup
    const onClick = vi.fn();
    const props = {
      open: true,
      icon: 'check' as const,
      title: 'Succès',
      description: 'Terminé',
      actions: [{ label: 'Continuer', onClick, variant: 'primary' as const }],
    };

    // Action
    render(<SuccessModal {...props} />);
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));

    // Assertion
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
