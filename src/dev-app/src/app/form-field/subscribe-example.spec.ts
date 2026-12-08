// Globals
import { TestBed } from '@angular/core/testing';

// App
import { SubscribeExample } from './subscribe-example';

describe('SubscribeExample', () => {
  it('asks for an email before anything is sent', async () => {
    const fixture = TestBed.createComponent(SubscribeExample);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(element.querySelector('[role="alert"]')?.textContent).toContain('Enter your email.');
    expect(element.querySelector('button')!.getAttribute('aria-busy')).toBeNull();
  });
});
