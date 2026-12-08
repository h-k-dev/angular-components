// Globals
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

// App
import { App } from './app';

describe('App', () => {
  it('lists the guides and the components in its navigation', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const links = [...fixture.nativeElement.querySelectorAll('nav a')];
    expect(links.map((link) => link.textContent.trim())).toEqual([
      'Theming',
      'Button',
      'Form field',
      'Select',
    ]);
  });

  it('offers a way past the navigation as its first stop', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    document.body.appendChild(element);
    const skip = element.querySelector<HTMLElement>('a, button, input, select')!;

    expect(skip.textContent?.trim()).toBe('Skip to content');

    skip.click();

    expect(document.activeElement).toBe(element.querySelector('main'));
  });
});
