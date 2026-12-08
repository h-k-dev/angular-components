// Globals
import { Component, signal, viewChildren } from '@angular/core';
import { TestBed } from '@angular/core/testing';

// Components
import { AcListbox } from './listbox';
import { AcOption } from './option';

@Component({
  imports: [
    // Components
    AcListbox,
    AcOption,
  ],
  template: `
    <div acListbox selectionMode="explicit" [(value)]="value">
      <div acOption value="a">Alpha</div>
      <div acOption value="b" label="Bravo">B</div>
    </div>
  `,
})
class Host {
  readonly value = signal('b');
  readonly options = viewChildren(AcOption);
}

describe('AcOption', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();

    return {
      fixture,
      options: fixture.componentInstance.options(),
      elements: [...fixture.nativeElement.querySelectorAll('[acOption]')] as HTMLElement[],
    };
  }

  it('says whether it is selected, and carries a check for when it is', () => {
    const { options, elements } = setup();

    expect(options.map((option) => option.selected())).toEqual([false, true]);
    expect(elements.map((element) => element.getAttribute('aria-selected'))).toEqual([
      'false',
      'true',
    ]);
    expect(elements[1].querySelector('svg.ac-option-check')).not.toBeNull();
  });

  it('is searched by its label, or by its text without one', () => {
    const { options } = setup();

    expect(options.map((option) => option.searchLabel())).toEqual(['Alpha', 'Bravo']);
  });

  it('becomes the active one under the pointer', () => {
    const { fixture, options, elements } = setup();

    elements[0].dispatchEvent(new Event('pointermove'));
    fixture.detectChanges();

    expect(options[0].active()).toBe(true);
    expect(elements[0].classList).toContain('ac-option-active');
  });
});
