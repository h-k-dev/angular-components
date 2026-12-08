// Globals
import { TestBed } from '@angular/core/testing';

// App
import { HIGHLIGHTER_STUB } from './highlighter.testing';
import { Snippet } from './snippet';

describe('Snippet', () => {
  it('shows the code plainly first, then highlighted', async () => {
    TestBed.configureTestingModule({ providers: [HIGHLIGHTER_STUB] });
    const fixture = TestBed.createComponent(Snippet);
    fixture.componentRef.setInput('code', 'const answer = 42;');
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('pre')?.textContent).toBe('const answer = 42;');

    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(element.querySelector('pre.shiki')).not.toBeNull();
    });
    expect(element.querySelector('pre.shiki')?.textContent).toBe('const answer = 42;');
  });
});
