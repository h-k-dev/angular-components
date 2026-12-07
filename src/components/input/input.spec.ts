import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AcInput } from './input';

@Component({
  imports: [AcInput],
  template: `<input acInput /><textarea acInput></textarea>`,
})
class Host {}

describe('AcInput', () => {
  it('adds its class and loads its stylesheet exactly once', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;

    expect(root.querySelector('input')!.classList).toContain('ac-input');
    expect(root.querySelector('textarea')!.classList).toContain('ac-input');

    const sheets = [...document.head.querySelectorAll('style')].filter(
      (style) =>
        style.textContent?.includes('.ac-input{') || style.textContent?.includes('.ac-input {'),
    );
    expect(sheets.length).toBe(1);
  });
});
