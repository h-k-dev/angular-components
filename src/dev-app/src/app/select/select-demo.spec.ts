// Globals
import { TestBed } from '@angular/core/testing';

// App
import { HIGHLIGHTER_STUB } from '../docs/highlighter.testing';
import { SelectDemo } from './select-demo';

describe('SelectDemo', () => {
  it('shows what was picked in the trigger', async () => {
    TestBed.configureTestingModule({ providers: [HIGHLIGHTER_STUB] });
    const fixture = TestBed.createComponent(SelectDemo);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const trigger = element.querySelector<HTMLElement>('[acSelect]')!;

    expect(trigger.textContent).toContain('Select a fruit');

    trigger.click();
    element.querySelectorAll<HTMLElement>('[acOption]')[1].click();
    await fixture.whenStable();

    expect(trigger.textContent).toContain('Banana');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });
});
