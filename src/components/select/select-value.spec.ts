// Globals
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

// Angular Components
import { AcListbox, AcOption } from '@h-k-dev/angular-components/listbox';

// Components
import { AcSelect, AcSelectPopup } from './select';
import { AcSelectValue } from './select-value';

@Component({
  imports: [
    // Angular Components
    AcListbox,
    AcOption,

    // Components
    AcSelect,
    AcSelectPopup,
    AcSelectValue,
  ],
  template: `
    <button acSelect #select="acSelect">
      <span acSelectValue placeholder="Pick a fruit"></span>
    </button>
    <div acSelectPopup [select]="select">
      <div acListbox [(value)]="value">
        <div acOption value="apple">Apple</div>
        <div acOption value="banana" label="Yellow one">Banana</div>
      </div>
    </div>
  `,
})
class Host {
  readonly value = signal<string | undefined>(undefined);
}

describe('AcSelectValue', () => {
  it('shows the placeholder, then the label of what is selected', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const value: HTMLElement = fixture.nativeElement.querySelector('[acSelectValue]');

    expect(value.textContent?.trim()).toBe('Pick a fruit');
    expect(value.classList).toContain('ac-select-value-placeholder');

    fixture.componentInstance.value.set('banana');
    await fixture.whenStable();

    expect(value.textContent?.trim()).toBe('Yellow one');
    expect(value.classList).not.toContain('ac-select-value-placeholder');
  });
});
