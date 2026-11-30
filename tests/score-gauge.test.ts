import { describe, expect, it } from 'vitest';
import { SAMPLE_QUIZ_QUESTIONS, MOCK_OFFERS } from '../lib/mock-data';

describe('TaskD domain fixtures', () => {
  it('provides valid XOF offers with tasks and candidates', () => {
    expect(MOCK_OFFERS.length).toBeGreaterThan(0);
    expect(MOCK_OFFERS[0].currency).toBe('XOF');
    expect(MOCK_OFFERS[0].tasks[0].candidates.length).toBeGreaterThan(0);
  });

  it('has at least one correct option per quiz question', () => {
    for (const q of SAMPLE_QUIZ_QUESTIONS) {
      expect(q.options.some((opt) => opt.isCorrect)).toBe(true);
    }
  });
});
