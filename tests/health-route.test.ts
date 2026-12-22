import { describe, expect, it } from 'vitest';
import { GET } from '../app/api/health/route';

describe('TECH-10 — Frontend health route', () => {
  it('Given a health request, When calling GET, Then it returns an OK status', async () => {
    // Setup
    // No request parameters are required.

    // Action
    const response = await GET();

    // Assertion
    expect(response.status).toBe(200);
  });

  it('Given a health request, When calling GET, Then it identifies the frontend service', async () => {
    // Setup
    // No request parameters are required.

    // Action
    const response = await GET();
    const data = await response.json();

    // Assertion
    expect(data.service).toBe('frontend');
  });

  it('Given a health request, When calling GET, Then it returns an OK status in the response body', async () => {
    // Setup
    // No request parameters are required.

    // Action
    const response = await GET();
    const data = await response.json();

    // Assertion
    expect(data.status).toBe('ok');
  });
});
