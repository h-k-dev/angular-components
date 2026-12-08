// Globals
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

// App
import { BUTTON_DOCS } from '../button/button.docs';
import { DocsStyling } from './docs-styling';
import { HIGHLIGHTER_STUB } from './highlighter.testing';

describe('DocsStyling', () => {
  it('lists the component’s own tokens and points to Theming for the shared ones', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), HIGHLIGHTER_STUB] });
    const fixture = TestBed.createComponent(DocsStyling);
    fixture.componentRef.setInput('docs', BUTTON_DOCS);
    fixture.componentRef.setInput('name', 'Button');
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    const names = [...element.querySelectorAll('.entries dt')].map((name) =>
      name.textContent?.trim(),
    );
    expect(names.length).toBeGreaterThan(0);
    expect(names.every((name) => name?.startsWith('--ac-button-'))).toBe(true);
    expect(element.querySelector('a')?.getAttribute('href')).toBe('/theming');
  });
});
