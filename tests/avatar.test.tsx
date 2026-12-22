import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { Avatar } from '../components/Avatar';

afterEach(() => {
  cleanup();
});

describe('TECH-04 — Avatar component', () => {
  it('Given a first name and a last name, When rendering the avatar, Then it displays both initials', () => {
    // Setup
    const first = 'Arsène';
    const last = 'Atchidi';

    // Action
    render(<Avatar first={first} last={last} />);

    // Assertion
    expect(screen.getByText('AA')).toBeTruthy();
  });

  it('Given only a first name, When rendering the avatar, Then it displays the first initial', () => {
    // Setup
    const first = 'Arsène';

    // Action
    render(<Avatar first={first} />);

    // Assertion
    expect(screen.getByText('A')).toBeTruthy();
  });

  it('Given only a last name, When rendering the avatar, Then it displays the last initial', () => {
    // Setup
    const last = 'Atchidi';

    // Action
    render(<Avatar last={last} />);

    // Assertion
    expect(screen.getByText('A')).toBeTruthy();
  });

  it('Given no name, When rendering the avatar, Then it displays a question mark', () => {
    // Setup
    // No first name or last name is provided.

    // Action
    render(<Avatar />);

    // Assertion
    expect(screen.getByText('?')).toBeTruthy();
  });

  it('Given a custom class name, When rendering the avatar, Then it applies that class', () => {
    // Setup
    const customClass = 'w-16 h-16';

    // Action
    const { container } = render(
      <Avatar first="Arsène" last="Atchidi" className={customClass} />,
    );

    // Assertion
    expect(container.firstElementChild?.classList.contains('w-16')).toBe(true);
  });

  it('Given no custom class name, When rendering the avatar, Then it applies the default classes', () => {
    // Setup
    // No custom class name is provided.

    // Action
    const { container } = render(<Avatar first="Arsène" last="Atchidi" />);

    // Assertion
    expect(container.firstElementChild?.classList.contains('w-10')).toBe(true);
  });
});
