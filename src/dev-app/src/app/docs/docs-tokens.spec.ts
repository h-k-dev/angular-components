// Globals
import { TestBed } from '@angular/core/testing';

// App
import { DocsTokens } from './docs-tokens';

describe('DocsTokens', () => {
  it('reads top down: the name, what it is for, then what it falls back to', async () => {
    const fixture = TestBed.createComponent(DocsTokens);
    fixture.componentRef.setInput('groups', [
      {
        title: 'Base tokens',
        description: 'Sizes are computed from these.',
        tokens: [{ name: '--ac-sys-spacing', fallback: '0.25rem', description: 'The unit.' }],
      },
    ]);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('h3')?.textContent).toBe('Base tokens');
    const [name, purpose, fallback] = [...element.querySelectorAll('.entries > div > *')];
    expect(name.textContent?.trim()).toBe('--ac-sys-spacing');
    expect(purpose.textContent?.trim()).toBe('The unit.');
    expect(fallback.querySelector('span')?.textContent).toBe('Falls back to');
    expect(fallback.querySelector('code')?.textContent).toBe('0.25rem');
  });
});
