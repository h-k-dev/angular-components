// Globals
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

// Angular Components
import { AcButton } from '@h-k-dev/angular-components/button';
import { AcInput } from '@h-k-dev/angular-components/input';

// Components
import { AcFormField, AcFormFieldControl, AcPrefix, AcSuffix } from './form-field';

@Component({
  imports: [
    // Angular Components
    AcButton,
    AcInput,

    // Components
    AcFormField,
    AcPrefix,
    AcSuffix,
  ],
  template: `
    <ac-form-field>
      <span acPrefix>$</span>
      <input acInput />
      <button acSuffix acButton [block]="block()">Go</button>
    </ac-form-field>
  `,
})
class Host {
  readonly block = signal(false);
}

@Component({
  imports: [
    // Components
    AcFormField,
    AcFormFieldControl,
    AcPrefix,
  ],
  template: `
    <ac-form-field>
      <span acPrefix>#</span>
      <div acFormFieldControl tabindex="0"></div>
    </ac-form-field>
  `,
})
class CustomControlHost {}

describe('AcFormField', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;

    return {
      fixture,
      group: root.querySelector<HTMLElement>('ac-form-field')!,
      input: root.querySelector('input')!,
      prefix: root.querySelector<HTMLElement>('span')!,
      button: root.querySelector('button')!,
    };
  }

  it('marks prefix and suffix with their classes', () => {
    const { prefix, button } = setup();
    expect(prefix.classList).toContain('ac-prefix');
    expect(button.classList).toContain('ac-suffix');
    expect(button.classList).not.toContain('ac-suffix-block');
  });

  it('reflects `block` as a class', async () => {
    const { fixture, button } = setup();
    fixture.componentInstance.block.set(true);
    await fixture.whenStable();
    expect(button.classList).toContain('ac-suffix-block');
  });

  it('focuses the control when a prefix or the group itself is clicked', () => {
    const { group, input, prefix } = setup();
    prefix.click();
    expect(document.activeElement).toBe(input);

    input.blur();
    group.click();
    expect(document.activeElement).toBe(input);
  });

  it('leaves focus alone when a button is clicked', () => {
    const { input, button } = setup();
    button.click();
    expect(document.activeElement).not.toBe(input);
  });

  it('makes its buttons ghost, xs and non-submitting by default', () => {
    const { button } = setup();
    expect(button.type).toBe('button');
    expect(button.classList).toContain('ac-button-ghost');
    expect(button.classList).toContain('ac-button-size-xs');
  });

  it('focuses a custom control', () => {
    const fixture = TestBed.createComponent(CustomControlHost);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;

    root.querySelector('span')!.click();
    expect(document.activeElement).toBe(root.querySelector('[acFormFieldControl]'));
  });
});
