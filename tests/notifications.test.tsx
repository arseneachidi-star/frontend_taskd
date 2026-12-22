
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import NotificationsPage from '@/app/notifications/page';
import type { NotificationDto } from '@/lib/types';

const mocks = vi.hoisted(() => ({
  api: vi.fn(),
  json: vi.fn(),
}));

vi.mock('@/lib/api', () => ({
  api: mocks.api,
  json: mocks.json,
}));

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    onClick,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a
      href={href}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
      }}
    >
      {children}
    </a>
  ),
}));

vi.mock('@/components/AppNavbar', () => ({
  AppNavbar: () => <nav>Navigation</nav>,
}));

vi.mock('@/components/Footer', () => ({
  Footer: () => <footer>Pied de page</footer>,
}));

vi.mock('@/components/StateMessage', () => ({
  Empty: ({ text }: { text: string }) => <p>{text}</p>,
  ErrorBox: ({ message }: { message: string }) =>
    message ? <p role="alert">{message}</p> : null,
  Loading: () => <p>Chargement...</p>,
}));

const notification: NotificationDto = {
  id: 1,
  type: 'MESSAGE',
  message: 'Vous avez reçu un nouveau message',
  link: '/messages',
  isRead: false,
  createdAt: '2026-12-16T11:50:00.000Z',
};

const notification2 = {
  id: 2,
  type: 'PAYMENT',
  message: 'Votre paiement est confirmé',
  link: '/payments',
  isRead: true,
  createdAt: '2026-12-16T11:00:00.000Z',
};

const paginated = (data: NotificationDto[], totalPages = 1) => ({
  data,
  meta: {
    page: 1,
    pageSize: 10,
    total: data.length,
    totalPages,
  },
});

describe('US-10 — Notifications', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.json.mockReturnValue({ method: 'POST' });
    mocks.api.mockResolvedValue(paginated([]));
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('Given a visitor, When opening notifications, Then it displays the heading', async () => {
    // Setup
    mocks.api.mockResolvedValue(paginated([notification]));

    // Action
    render(<NotificationsPage />);

    // Assertion
    expect(await screen.findByRole('heading', { name: 'Notifications' })).toBeTruthy();
  });

  it('Given notifications are loading, When opening the page, Then it displays the loading state', () => {
    // Setup
    mocks.api.mockReturnValue(new Promise(() => {}));

    // Action
    render(<NotificationsPage />);

    // Assertion
    expect(screen.getByText('Chargement...')).toBeTruthy();
  });

  it('Given no notifications, When loading completes, Then it displays the empty state', async () => {
    // Setup
    mocks.api.mockResolvedValue(paginated([]));

    // Action
    render(<NotificationsPage />);

    // Assertion
    expect(await screen.findByText('Aucune notification.')).toBeTruthy();
  });

  it('Given unread notifications, When loading completes, Then it displays their message and date', async () => {
    // Setup
    mocks.api.mockResolvedValue(paginated([{
      ...notification,
      createdAt: '2020-01-01T00:00:00.000Z',
    }]));

    // Action
    render(<NotificationsPage />);
    await screen.findByText(notification.message);

    // Assertion
    expect(await screen.findByText(/^Il y a \d+ j$/)).toBeTruthy();
  });

  it('Given a payment notification, When displaying it, Then it links to payment history', async () => {
    // Setup
    mocks.api.mockResolvedValue(paginated([notification2]));

    // Action
    render(<NotificationsPage />);

    // Assertion
    expect((await screen.findByRole('link', { name: /Votre paiement est confirmé/ })).getAttribute('href')).toBe('/history');
  });

  it('Given a task notification, When displaying it, Then it links to offers', async () => {
    // Setup
    mocks.api.mockResolvedValue(paginated([{
      ...notification,
      link: '/tasks/25',
    }]));

    // Action
    render(<NotificationsPage />);

    // Assertion
    expect((await screen.findByRole('link', { name: /Vous avez reçu un nouveau message/ })).getAttribute('href')).toBe('/offers');
  });

  it('Given a notification with no link, When displaying it, Then it links to notifications', async () => {
    // Setup
    mocks.api.mockResolvedValue(paginated([{
      ...notification,
      link: null,
    }]));

    // Action
    render(<NotificationsPage />);

    // Assertion
    expect((await screen.findByRole('link', { name: /Vous avez reçu un nouveau message/ })).getAttribute('href')).toBe('/notifications');
  });

  it('Given an unread notification, When clicking it, Then it requests to mark it as read', async () => {
    // Setup
    mocks.api.mockImplementation((url) => {
      if (url === '/notifications?page=1') return Promise.resolve(paginated([notification]));
      return Promise.resolve({});
    });
    render(<NotificationsPage />);
    const link = await screen.findByRole('link', { name: /Vous avez reçu un nouveau message/ });
    // Action
    fireEvent.click(link);
    // Assertion
    await waitFor(() => {


      expect(mocks.api).toHaveBeenCalledWith('/notifications/1/read', { method: 'POST' });
    });
  });

  it('Given unread notifications, When marking all as read, Then it updates their visual state', async () => {
    // Setup
    mocks.api.mockResolvedValue(paginated([notification]));
    render(<NotificationsPage />);
    const link = await screen.findByRole('link', { name: /Vous avez reçu un nouveau message/ });
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Tout marquer comme lu' }));
    // Assertion
    await waitFor(() => {


      expect(link.className).toContain('bg-white');
    });
  });

  it('Given more notification pages, When clicking load more, Then it appends the next page', async () => {
    // Setup
    mocks.api.mockImplementation((url) => {
      if (url === '/notifications?page=1') {
        return Promise.resolve(paginated([notification], 2));
      }
      if (url === '/notifications?page=2') {
        return Promise.resolve(paginated([notification2], 2));
      }
      return Promise.resolve(paginated([]));
    });
    render(<NotificationsPage />);
    await screen.findByText(notification.message);
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Voir plus ...' }));
    // Assertion


    expect(await screen.findByText(notification2.message)).toBeTruthy();
  });
});
