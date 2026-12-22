import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import MessagesPage from '../app/messages/page';

const mocks = vi.hoisted(() => ({
  api: vi.fn(),
  json: vi.fn(),
  getSearchParam: vi.fn(),
  useCurrentUser: vi.fn(),
}));

vi.mock('@/lib/api', () => ({
  api: mocks.api,
  json: mocks.json,
}));

vi.mock('@/lib/auth', () => ({
  useCurrentUser: mocks.useCurrentUser,
}));

vi.mock('next/navigation', () => ({
  useSearchParams: () => ({ get: mocks.getSearchParam }),
}));

vi.mock('@/components/AppNavbar', () => ({
  AppNavbar: () => <nav>Navigation</nav>,
}));

vi.mock('@/components/Footer', () => ({
  Footer: () => <footer>Pied de page</footer>,
}));

const conversation = {
  peer: {
    id: 42,
    firstName: 'Marie',
    lastName: 'Diallo',
    username: 'marie',
  },
  lastMessage: {
    id: 10,
    senderId: 42,
    content: 'Dernier aperçu',
    createdAt: '2026-12-10T10:00:00.000Z',
  },
  unread: 2,
};

const incomingMessage = {
  id: 11,
  senderId: 42,
  receiverId: 1,
  content: 'Bonjour Arsène',
  createdAt: '2026-12-10T10:05:00.000Z',
};

const paginated = (data: typeof incomingMessage[]) => ({
  data,
  meta: {
    page: 1,
    pageSize: 10,
    total: data.length,
    totalPages: 1,
  },
});

beforeEach(() => {
  mocks.api.mockReset();
  mocks.json.mockReset();
  mocks.getSearchParam.mockReturnValue(null);
  mocks.useCurrentUser.mockReturnValue({
    user: { id: 1, firstName: 'Arsène', lastName: 'Atchidi' },
    loading: false,
  });
  mocks.json.mockImplementation((method, body) => ({ method, body }));

  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
    configurable: true,
    value: vi.fn(),
  });
});

afterEach(() => {
  cleanup();
});

describe('US-09 — Messaging', () => {
  it('Given a visitor, When opening the messaging page, Then it displays the heading', () => {
    // Setup
    mocks.api.mockResolvedValue([]);
    // Action
    render(<MessagesPage />);
    // Assertion


    expect(screen.getByRole('heading', { name: 'Messagerie' })).toBeTruthy();
  });

  it('Given no conversations, When loading messages, Then it displays the empty state', async () => {
    // Setup
    mocks.api.mockResolvedValue([]);
    // Action
    render(<MessagesPage />);
    // Assertion


    expect(await screen.findByText('Aucune conversation.')).toBeTruthy();
  });

  it('Given existing conversations, When loading messages, Then it displays the contact and unread count', async () => {
    // Setup
    mocks.api.mockResolvedValue([conversation]);
    // Action
    render(<MessagesPage />);
    // Assertion


    expect(
      await screen.findByRole('button', { name: /Marie Diallo[\s\S]*2/ }),
    ).toBeTruthy();
  });

  it('Given a conversation in the list, When selecting the contact, Then it displays the message thread', async () => {
    // Setup
    mocks.api.mockImplementation((url) => {
      if (url === '/messages/conversations') return Promise.resolve([conversation]);
      if (url === '/messages/with/42') return Promise.resolve(paginated([incomingMessage]));
      return Promise.resolve({});
    });
    render(<MessagesPage />);
    const contact = await screen.findByRole('button', { name: /Marie Diallo/ });
    // Action
    fireEvent.click(contact);
    // Assertion


    expect(await screen.findByText('Bonjour Arsène')).toBeTruthy();
  });

  it('Given a recipient ID in the URL, When opening the page, Then it opens that conversation directly', async () => {
    // Setup
    mocks.getSearchParam.mockImplementation((name) => name === 'to' ? '42' : null);
    mocks.api.mockImplementation((url) => {
      if (url === '/messages/conversations') return Promise.resolve([]);
      if (url === '/messages/with/42') return Promise.resolve(paginated([incomingMessage]));
      return Promise.resolve({});
    });
    // Action
    render(<MessagesPage />);
    // Assertion


    expect(await screen.findByText('Utilisateur n°42')).toBeTruthy();
  });

  it('Given an open conversation, When sending a message with extra spaces, Then it sends trimmed content', async () => {
    // Setup
    mocks.getSearchParam.mockImplementation((name) => name === 'to' ? '42' : null);
    mocks.api.mockImplementation((url) => {
      if (url === '/messages/conversations') return Promise.resolve([conversation]);
      if (url === '/messages/with/42') return Promise.resolve(paginated([]));
      if (url === '/messages') return Promise.resolve({});
      return Promise.resolve({});
    });
    render(<MessagesPage />);
    const input = await screen.findByPlaceholderText('Écrivez votre message...');
    fireEvent.change(input, { target: { value: '  Salut  ' } });
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Envoyer' }));
    // Assertion
    await waitFor(() => {


      expect(mocks.api).toHaveBeenCalledWith(
        '/messages',
        { method: 'POST', body: { receiverId: 42, content: 'Salut' } },
      );
    });
  });

  it('Given a conversation loading error, When loading the conversation list, Then it displays the error', async () => {
    // Setup
    mocks.api.mockRejectedValue(new Error('Erreur conversations'));
    // Action
    render(<MessagesPage />);
    // Assertion


    expect(await screen.findByText('Erreur conversations')).toBeTruthy();
  });

  it('Given a thread loading error, When opening a conversation, Then it displays the error', async () => {
    // Setup
    mocks.getSearchParam.mockImplementation((name) => name === 'to' ? '42' : null);
    mocks.api.mockImplementation((url) => {
      if (url === '/messages/conversations') return Promise.resolve([]);
      if (url === '/messages/with/42') return Promise.reject(new Error('Erreur discussion'));
      return Promise.resolve({});
    });
    // Action
    render(<MessagesPage />);
    // Assertion


    expect(await screen.findByText('Erreur discussion')).toBeTruthy();
  });

  it('Given a message sending error, When submitting a message, Then it displays the error', async () => {
    // Setup
    mocks.getSearchParam.mockImplementation((name) => name === 'to' ? '42' : null);
    mocks.api.mockImplementation((url) => {
      if (url === '/messages/conversations') return Promise.resolve([]);
      if (url === '/messages/with/42') return Promise.resolve(paginated([]));
      if (url === '/messages') return Promise.reject(new Error('Envoi impossible'));
      return Promise.resolve({});
    });
    render(<MessagesPage />);
    const input = await screen.findByPlaceholderText('Écrivez votre message...');
    fireEvent.change(input, { target: { value: 'Bonjour' } });
    // Action
    fireEvent.click(screen.getByRole('button', { name: 'Envoyer' }));
    // Assertion


    expect(await screen.findByText('Envoi impossible')).toBeTruthy();
  });
});
