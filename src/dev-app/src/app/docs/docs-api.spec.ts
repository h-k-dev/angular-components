// Globals
import { TestBed } from '@angular/core/testing';

// App
import { BUTTON_DOCS } from '../button/button.docs';
import { DocsApi } from './docs-api';
import { HIGHLIGHTER_STUB } from './highlighter.testing';

describe('DocsApi', () => {
  it('lists each property with its type written out', async () => {
    TestBed.configureTestingModule({ providers: [HIGHLIGHTER_STUB] });
    const fixture = TestBed.createComponent(DocsApi);
    fixture.componentRef.setInput('docs', BUTTON_DOCS);
    fixture.componentRef.setInput('name', 'Button');
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    const variant = element.querySelector('.entries > div')!;
    expect(variant.querySelector('dt')?.textContent?.trim()).toBe('variant');
    expect(variant.querySelector('pre')?.textContent).toContain("'default' | 'destructive'");
  });
});
