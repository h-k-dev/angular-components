// Globals
import { TestBed } from '@angular/core/testing';

// App
import { Code } from './code';

describe('Code', () => {
  it('starts folded, and offers a button per file only when there are several', async () => {
    const fixture = TestBed.createComponent(Code);
    fixture.componentRef.setInput('files', [
      'form-field/a-example.html',
      'form-field/a-example.ts',
    ]);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const toggle = element.querySelector('.dev-code-toggle')!;

    expect(toggle.textContent?.trim()).toBe('View code');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(element.querySelector<HTMLElement>('.dev-code-source')!.hidden).toBe(true);

    const files = [...element.querySelectorAll('.dev-code-files button')];
    expect(files.map((file) => file.textContent?.trim())).toEqual(['HTML', 'TypeScript']);
  });

  it('names its button after the example, starting with the words it shows', async () => {
    const fixture = TestBed.createComponent(Code);
    fixture.componentRef.setInput('source', 'button/button-demo.html');
    fixture.componentRef.setInput('example', 'Variants');
    await fixture.whenStable();
    const toggle = fixture.nativeElement.querySelector('.dev-code-toggle')!;

    expect(toggle.getAttribute('aria-label')).toBe('View code: Variants');
  });
});
