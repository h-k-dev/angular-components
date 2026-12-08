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
    ]);
  });
});
