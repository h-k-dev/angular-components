// Globals
import { TestBed } from '@angular/core/testing';

// App
import { Backdrop } from './backdrop';

describe('Backdrop', () => {
  it('is decoration only: its drawing is hidden from assistive technology', async () => {
    const fixture = TestBed.createComponent(Backdrop);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('svg').getAttribute('aria-hidden')).toBe('true');
  });
});
