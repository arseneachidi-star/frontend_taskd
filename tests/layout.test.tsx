import { describe, expect, it } from 'vitest';
import RootLayout, { metadata } from '../app/layout';

describe('TECH-10 — Root layout', () => {
  it('Given the application metadata, When reading the metadata, Then it exposes the TaskD title', () => {
    // Setup
    const expectedTitle = 'TaskD — Déléguez facilement vos tâches et trouvez les meilleurs talents';

    // Action
    const title = metadata.title;

    // Assertion
    expect(title).toBe(expectedTitle);
  });

  it('Given the root layout, When rendering the layout, Then it uses French as the document language', () => {
    // Setup
    const children = <main>Test content</main>;

    // Action
    const layout = RootLayout({ children });

    // Assertion
    expect(layout.props.lang).toBe('fr');
  });

  it('Given the root layout, When rendering the layout, Then it places children inside the body', () => {
    // Setup
    const children = <main>Test content</main>;

    // Action
    const layout = RootLayout({ children });

    // Assertion
    expect(layout.props.children.props.children).toBe(children);
  });
});
