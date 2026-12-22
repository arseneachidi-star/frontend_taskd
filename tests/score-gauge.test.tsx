import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { ScoreGauge } from '../components/ScoreGauge';

afterEach(() => {
  cleanup();
});

describe('TECH-06 — Score gauge', () => {
  it('Given a score of 75, When rendering the gauge, Then it displays the score', () => {
    // Setup
    const score = 75;

    // Action
    render(<ScoreGauge score={score} />);

    // Assertion
    expect(screen.getByText('75')).toBeTruthy();
  });

  it('Given a score below zero, When rendering the gauge, Then it clamps the score to zero', () => {
    // Setup
    const score = -10;

    // Action
    render(<ScoreGauge score={score} />);

    // Assertion
    expect(screen.getByText('0')).toBeTruthy();
  });

  it('Given a score above 100, When rendering the gauge, Then it clamps the score to 100', () => {
    // Setup
    const score = 120;

    // Action
    render(<ScoreGauge score={score} />);

    // Assertion
    expect(screen.getByText('100')).toBeTruthy();
  });

  it('Given a score of 60, When rendering the gauge, Then it uses the green color', () => {
    // Setup
    const score = 60;

    // Action
    const { container } = render(<ScoreGauge score={score} />);

    // Assertion
    expect(container.querySelectorAll('circle')[1].getAttribute('stroke')).toBe('#22C55E');
  });

  it('Given a score of 50, When rendering the gauge, Then it uses the orange color', () => {
    // Setup
    const score = 50;

    // Action
    const { container } = render(<ScoreGauge score={score} />);

    // Assertion
    expect(container.querySelectorAll('circle')[1].getAttribute('stroke')).toBe('#F59E0B');
  });

  it('Given a score of 20, When rendering the gauge, Then it uses the red color', () => {
    // Setup
    const score = 20;

    // Action
    const { container } = render(<ScoreGauge score={score} />);

    // Assertion
    expect(container.querySelectorAll('circle')[1].getAttribute('stroke')).toBe('#EF4444');
  });

  it('Given a large gauge, When rendering the gauge, Then it displays the percentage and custom label', () => {
    // Setup
    const score = 85;
    const subLabel = 'Score global';

    // Action
    const { container } = render(
      <ScoreGauge score={score} size="lg" subLabel={subLabel} />,
    );

    // Assertion
    expect(container.textContent).toContain('85%Score global');
  });

  it('Given a large gauge, When rendering the gauge, Then it uses the large dimensions', () => {
    // Setup
    const score = 70;

    // Action
    const { container } = render(<ScoreGauge score={score} size="lg" />);

    // Assertion
    expect(container.firstElementChild?.getAttribute('style')).toContain('104px');
  });
});
