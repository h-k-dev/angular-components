// Globals
import { TestBed } from '@angular/core/testing';

// App
import { ButtonDemo } from './button-demo';

describe('ButtonDemo', () => {
  it('shows every variant, each example with its code panel', async () => {
    const fixture = TestBed.createComponent(ButtonDemo);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    const variants = [...element.querySelectorAll('section:first-of-type .preview [acButton]')];
    expect(variants.map((button) => button.textContent?.trim())).toEqual([
      'default',
      'secondary',
      'outline',
      'ghost',
      'destructive',
      'link',
    ]);
    expect(element.querySelectorAll('dev-code').length).toBe(
      element.querySelectorAll('.preview').length,
    );
  });
});
