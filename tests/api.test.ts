
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  API_URL,
  ApiError,
  api,
  clearToken,
  downloadFile,
  getToken,
  json,
  setToken,
} from '../lib/api';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('TECH-03 — HTTP client', () => {
  it('Given a stored token, When reading the token, Then the stored value is returned', () => {
    vi.stubGlobal('window', {});
    vi.stubGlobal('localStorage', {
      getItem: vi.fn().mockReturnValue('test-token'),
    });
    const result = getToken();


    expect(result).toBe('test-token');
  });

  it('Given no browser environment, When reading the token, Then null is returned', () => {
    vi.stubGlobal('window', undefined);
    const result = getToken();


    expect(result).toBeNull();
  });

  it('Given a token, When storing it, Then localStorage receives the token', () => {
    const storage = { setItem: vi.fn() };
    vi.stubGlobal('localStorage', storage);
    setToken('new-token');


    expect(storage.setItem).toHaveBeenCalledWith('taskd_token', 'new-token');
  });

  it('Given a stored token, When clearing it, Then localStorage removes it', () => {
    const storage = { removeItem: vi.fn() };
    vi.stubGlobal('localStorage', storage);
    clearToken();


    expect(storage.removeItem).toHaveBeenCalledWith('taskd_token');
  });

  it('Given an HTTP error, When creating an ApiError, Then the message is preserved', () => {
    const error = new ApiError(404, 'Not found');
    const result = error.message;


    expect(result).toBe('Not found');
  });

  it('Given an HTTP error, When creating an ApiError, Then the status is preserved', () => {
    const error = new ApiError(404, 'Not found');
    const result = error.status;


    expect(result).toBe(404);
  });

  it('Given an API URL, When reading the configuration, Then the URL is defined', () => {
    const configuredUrl = API_URL;
    const result = Boolean(configuredUrl);


    expect(result).toBe(true);
  });

  it('Given a POST request, When creating JSON options, Then the method is POST', () => {
    const input = { name: 'Arsène' };
    const result = json('POST', input);


    expect(result.method).toBe('POST');
  });

  it('Given a request body, When creating JSON options, Then the body is serialized', () => {
    const input = { name: 'Arsène' };
    const result = json('POST', input);


    expect(result.body).toBe(JSON.stringify(input));
  });

  it('Given a successful response, When calling the API, Then the response data is returned', async () => {
    const response = new Response(JSON.stringify({ status: 'ok' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
    const result = await api<{ status: string }>('/health');


    expect(result.status).toBe('ok');
  });

  it('Given a request, When calling the API, Then the JSON content type is sent', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: 'ok' }), { status: 200 }),
    );
    vi.stubGlobal('fetch', fetchMock);
    await api('/health');


    expect(fetchMock.mock.calls[0][1].headers).toHaveProperty(
      'Content-Type',
      'application/json',
    );
  });

  it('Given a stored token, When calling the API, Then the authorization header is sent', async () => {
    vi.stubGlobal('window', {});
    vi.stubGlobal('localStorage', {
      getItem: vi.fn().mockReturnValue('test-token'),
    });
    const fetchMock = vi.fn().mockResolvedValue(
      new Response('{}', { status: 200 }),
    );
    vi.stubGlobal('fetch', fetchMock);
    await api('/private');


    expect(fetchMock.mock.calls[0][1].headers).toHaveProperty(
      'Authorization',
      'Bearer test-token',
    );
  });

  it('Given a server error response, When calling the API, Then an ApiError is thrown', async () => {
    const response = new Response(
      JSON.stringify({ message: 'Server error' }),
      { status: 500 },
    );
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
    const request = api('/error');


    await expect(request).rejects.toBeInstanceOf(ApiError);
  });

  it('Given a validation error array, When calling the API, Then the messages are joined', async () => {
    const response = new Response(
      JSON.stringify({
        message: ['Name required', 'Email invalid'],
      }),
      { status: 400 },
    );
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
    const request = api('/validation');


    await expect(request).rejects.toThrow(
      'Name required, Email invalid',
    );
  });

  it('Given an unauthorized response, When calling the API, Then an ApiError is thrown', async () => {
    vi.stubGlobal('window', {});
    vi.stubGlobal('localStorage', {
      getItem: vi.fn().mockReturnValue('expired-token'),
      removeItem: vi.fn(),
    });
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('{}', { status: 401 })),
    );
    const request = api('/private');


    await expect(request).rejects.toBeInstanceOf(ApiError);
  });

  it('Given an unauthorized response, When calling the API, Then the stored token is cleared', async () => {
    const storage = { removeItem: vi.fn() };
    vi.stubGlobal('window', {});
    vi.stubGlobal('localStorage', {
      getItem: vi.fn().mockReturnValue('expired-token'),
      removeItem: storage.removeItem,
    });
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('{}', { status: 401 })),
    );
    await api('/private').catch(() => undefined);


    expect(storage.removeItem).toHaveBeenCalledWith('taskd_token');
  });

  it('Given a network failure, When calling the API, Then a connection error is thrown', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('Network error')),
    );
    const request = api('/health');


    await expect(request).rejects.toThrow(
      'Impossible de joindre le serveur.',
    );
  });

  it('Given a 204 response, When calling the API, Then undefined is returned', async () => {
    const response = new Response(null, { status: 204 });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
    const result = await api('/logout');


    expect(result).toBeUndefined();
  });

  it('Given a file ID, When downloading a file, Then the correct download URL is requested', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 403,
    });
    vi.stubGlobal('fetch', fetchMock);
    await downloadFile(42, 'document.pdf').catch(() => undefined);


    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/files/42/download`,
      { headers: {} },
    );
  });

  it('Given a stored token, When downloading a file, Then the authorization header is sent', async () => {
    vi.stubGlobal('window', {});
    vi.stubGlobal('localStorage', {
      getItem: vi.fn().mockReturnValue('download-token'),
    });
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 403,
    });
    vi.stubGlobal('fetch', fetchMock);
    await downloadFile(42, 'document.pdf').catch(() => undefined);


    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/files/42/download`,
      { headers: { Authorization: 'Bearer download-token' } },
    );
  });

  it('Given a successful download, When downloading a file, Then the file is attached to the document', async () => {
    const anchor = {
      href: '',
      download: '',
      click: vi.fn(),
      remove: vi.fn(),
    };
    const appendChild = vi.fn();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        blob: vi.fn().mockResolvedValue(new Blob(['test'])),
      }),
    );
    vi.stubGlobal('URL', {
      createObjectURL: vi.fn().mockReturnValue('blob:test-file'),
      revokeObjectURL: vi.fn(),
    });
    vi.stubGlobal('document', {
      createElement: vi.fn().mockReturnValue(anchor),
      body: { appendChild },
    });
    await downloadFile(42, 'document.pdf');


    expect(appendChild).toHaveBeenCalledWith(anchor);
  });

  it('Given a successful download, When downloading a file, Then the correct filename is assigned', async () => {
    const anchor = {
      href: '',
      download: '',
      click: vi.fn(),
      remove: vi.fn(),
    };
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        blob: vi.fn().mockResolvedValue(new Blob(['test'])),
      }),
    );
    vi.stubGlobal('URL', {
      createObjectURL: vi.fn().mockReturnValue('blob:test-file'),
      revokeObjectURL: vi.fn(),
    });
    vi.stubGlobal('document', {
      createElement: vi.fn().mockReturnValue(anchor),
      body: { appendChild: vi.fn() },
    });
    await downloadFile(42, 'document.pdf');


    expect(anchor.download).toBe('document.pdf');
  });

  it('Given a successful download, When downloading a file, Then the temporary URL is revoked', async () => {
    const revokeObjectURL = vi.fn();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        blob: vi.fn().mockResolvedValue(new Blob(['test'])),
      }),
    );
    vi.stubGlobal('URL', {
      createObjectURL: vi.fn().mockReturnValue('blob:test-file'),
      revokeObjectURL,
    });
    vi.stubGlobal('document', {
      createElement: vi.fn().mockReturnValue({
        click: vi.fn(),
        remove: vi.fn(),
      }),
      body: { appendChild: vi.fn() },
    });
    await downloadFile(42, 'document.pdf');


    expect(revokeObjectURL).toHaveBeenCalledWith('blob:test-file');
  });

  it('Given a failed download response, When downloading a file, Then an ApiError is thrown', async () => {
    const response = {
      ok: false,
      status: 403,
    };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
    const request = downloadFile(42, 'document.pdf');


    await expect(request).rejects.toBeInstanceOf(ApiError);
  });

  it('Given a failed download response, When downloading a file, Then the download error message is returned', async () => {
    const response = {
      ok: false,
      status: 403,
    };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
    const request = downloadFile(42, 'document.pdf');


    await expect(request).rejects.toThrow('Téléchargement impossible');
  });
});
