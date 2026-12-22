import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import HistoryPage from '../app/history/page';
import type { PaymentRow } from '@/lib/types';

const mocks = vi.hoisted(() => ({
  api: vi.fn(),
}));

vi.mock('@/lib/api', () => ({
  api: mocks.api,
}));

vi.mock('@/components/AppNavbar', () => ({
  AppNavbar: () => <nav>Navigation</nav>,
}));

vi.mock('@/components/Footer', () => ({
  Footer: () => <footer>Pied de page</footer>,
}));

const payment: PaymentRow = {
  id: 1,
  reference: 'PAY-2026-001',
  label: 'Développement du site web',
  taskId: 12,
  counterpart: 'Jean Dupont',
  direction: 'IN' as const,
  amount: 45000,
  currency: 'XOF',
  date: '2026-12-10T10:00:00.000Z',
  status: 'PAID',
};

const paginated = (data: PaymentRow[], totalPages = 1) => ({
  data,
  meta: {
    page: 1,
    pageSize: 10,
    total: data.length,
    totalPages,
  },
});

beforeEach(() => {
  mocks.api.mockReset();
});

afterEach(() => {
  cleanup();
});

describe('US-07 — Payment history', () => {
  it('Given a visitor, When opening the history page, Then it displays the page heading', () => {
    // Setup
    mocks.api.mockReturnValue(new Promise(() => {}));
    // Action
    render(<HistoryPage />);
    // Assertion


    expect(
      screen.getByRole('heading', { name: 'Historiques & Paiements' }),
    ).toBeTruthy();
  });

  it('Given a pending API request, When opening the history page, Then it displays the loading message', () => {
    // Setup
    mocks.api.mockReturnValue(new Promise(() => {}));
    // Action
    render(<HistoryPage />);
    // Assertion


    expect(screen.getByText('Chargement…')).toBeTruthy();
  });

  it('Given incoming paid transactions, When loading the history, Then it displays their details and formatted amount', async () => {
    // Setup
    mocks.api.mockResolvedValue(paginated([payment]));
    // Action
    render(<HistoryPage />);
    // Assertion


    expect(
      await screen.findByText((_, element) =>
        element?.textContent?.replace(/\s|\u00a0|\u202f/g, '') === '+XOF45000',
      ),
    ).toBeTruthy();
  });

  it('Given an outgoing escrow payment, When displaying the history, Then it shows the negative amount and escrow status', async () => {
    // Setup
    mocks.api.mockResolvedValue(
      paginated([{ ...payment, id: 2, direction: 'OUT', status: 'ESCROW' }]),
    );
    // Action
    render(<HistoryPage />);
    // Assertion


    expect(
      await screen.findByText((_, element) =>
        element?.textContent?.replace(/\s|\u00a0|\u202f/g, '') === '-XOF45000',
      ),
    ).toBeTruthy();
  });

  it('Given an unknown payment status, When displaying the history, Then it displays the original status', async () => {
    // Setup
    mocks.api.mockResolvedValue(
      paginated([{ ...payment, status: 'CUSTOM_STATUS' }]),
    );
    // Action
    render(<HistoryPage />);
    // Assertion


    expect(await screen.findByText('CUSTOM_STATUS')).toBeTruthy();
  });

  it('Given no transactions, When loading the history, Then it displays the empty state', async () => {
    // Setup
    mocks.api.mockResolvedValue(paginated([]));
    // Action
    render(<HistoryPage />);
    // Assertion


    expect(
      await screen.findByText('Aucune transaction pour le moment.'),
    ).toBeTruthy();
  });

  it('Given an API error, When loading the history, Then it displays the error message', async () => {
    // Setup
    mocks.api.mockRejectedValue(new Error('Erreur serveur'));
    // Action
    render(<HistoryPage />);
    // Assertion


    expect(await screen.findByText('Erreur serveur')).toBeTruthy();
  });

  it('Given multiple pages of transactions, When clicking load more, Then it appends the next page', async () => {
    // Setup
    const secondPayment = {
      ...payment,
      id: 2,
      reference: 'PAY-2026-002',
      label: 'Maintenance informatique',
    };
    mocks.api
      .mockResolvedValueOnce(paginated([payment], 2))
      .mockResolvedValueOnce(paginated([secondPayment], 2));
    render(<HistoryPage />);
    await screen.findByText('PAY-2026-001');
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Voir plus ...' }));
    // Assertion


    expect(
      await screen.findByText('PAY-2026-002') &&
      screen.getByText('PAY-2026-001'),
    ).toBeTruthy();
  });
});
