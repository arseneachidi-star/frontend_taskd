import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  api: vi.fn(),
  json: vi.fn((method: string, body?: unknown) => ({ method, body })),
  push: vi.fn(),
}));

vi.mock('@/lib/api', () => ({
  api: mocks.api,
  json: mocks.json,
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mocks.push }),
}));

vi.mock('next/image', () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <img {...props} alt={props.alt ?? ''} />
  ),
}));

vi.mock('@/components/AppNavbar', () => ({
  AppNavbar: () => <nav>Navigation</nav>,
}));

vi.mock('@/components/Footer', () => ({
  Footer: () => <footer>Pied de page</footer>,
}));

vi.mock('@/components/StateMessage', () => ({
  ErrorBox: ({ message }: { message: string }) =>
    message ? <p role="alert">{message}</p> : null,
}));

import CreateOfferPage from '@/app/offers/create/page';

afterEach(() => cleanup());

describe('US-13 — Create an offer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.api.mockResolvedValue({ id: 25 });
  });

  it('Given the creation page, When opening it, Then it displays the offer form', () => {
    // Setup

    // Action
    render(<CreateOfferPage />);

    // Assertion
    expect(screen.getByRole('heading', { name: 'Associez une ou plusieurs tâches' })).toBeTruthy();
  });

  it('Given an invalid budget, When submitting the offer, Then it displays a validation error', () => {
    // Setup
    const { container } = render(<CreateOfferPage />);
    const inputs = container.querySelectorAll('input');
    fireEvent.change(inputs[0], { target: { value: 'Mon projet' } });
    fireEvent.change(inputs[1], { target: { value: '100000' } });
    fireEvent.change(inputs[2], { target: { value: '50000' } });

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter une tâche' }));

    // Assertion
    expect(screen.getByRole('alert').textContent).toContain('Le budget maximum');
  });

  it('Given valid offer information, When submitting the form, Then it creates the offer and redirects to task creation', async () => {
    // Setup
    const { container } = render(<CreateOfferPage />);
    const inputs = container.querySelectorAll('input');
    fireEvent.change(inputs[0], { target: { value: 'Application web' } });
    fireEvent.change(inputs[1], { target: { value: '50000' } });
    fireEvent.change(inputs[2], { target: { value: '150000' } });

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter une tâche' }));

    // Assertion
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith('/offers/25/tasks/new'));
  });

  it('Given valid offer information, When submitting the form, Then it sends the expected offer data', async () => {
    // Setup
    const { container } = render(<CreateOfferPage />);
    const inputs = container.querySelectorAll('input');
    fireEvent.change(inputs[0], { target: { value: 'Application web' } });
    fireEvent.change(inputs[1], { target: { value: '50000' } });
    fireEvent.change(inputs[2], { target: { value: '150000' } });

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter une tâche' }));

    // Assertion
    await waitFor(() => expect(mocks.api).toHaveBeenCalledWith(
      '/offers',
      { method: 'POST', body: { name: 'Application web', minBudget: 50000, maxBudget: 150000 } },
    ));
  });

  it('Given an API error, When creating an offer, Then it displays the error message', async () => {
    // Setup
    mocks.api.mockRejectedValue(new Error('Création impossible'));
    const { container } = render(<CreateOfferPage />);
    const inputs = container.querySelectorAll('input');
    fireEvent.change(inputs[0], { target: { value: 'Application web' } });
    fireEvent.change(inputs[1], { target: { value: '50000' } });
    fireEvent.change(inputs[2], { target: { value: '150000' } });

    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter une tâche' }));

    // Assertion
    expect(await screen.findByText('Création impossible')).toBeTruthy();
  });
});
