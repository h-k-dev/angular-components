// Globals
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

// App
import { ComponentPage } from './component-page';

describe('ComponentPage', () => {
  it('titles the page and offers its three tabs', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ComponentPage);
    fixture.componentRef.setInput('name', 'Button');
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('h1')?.textContent).toBe('Button');
    const tabs = [...element.querySelectorAll('[role="tab"]')];
    expect(tabs.map((tab) => tab.textContent?.trim())).toEqual(['Overview', 'API', 'Styling']);
  });
});
