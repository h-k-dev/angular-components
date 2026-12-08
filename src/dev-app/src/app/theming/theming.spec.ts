// Globals
import { TestBed } from '@angular/core/testing';

// App
import { HIGHLIGHTER_STUB } from '../docs/highlighter.testing';
import { Theming } from './theming';

describe('Theming', () => {
  it('lists the system tokens, colours then base', async () => {
    TestBed.configureTestingModule({ providers: [HIGHLIGHTER_STUB] });
    const fixture = TestBed.createComponent(Theming);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('h1')?.textContent).toBe('Theming');
    const groups = [...element.querySelectorAll('h3')].map((title) => title.textContent);
    expect(groups).toEqual(['Colour tokens', 'Base tokens']);
    expect(element.textContent).toContain('--ac-sys-primary');
  });
});
