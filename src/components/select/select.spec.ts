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
    <button acSelect #select="acSelect" [disabled]="disabled()" [(expanded)]="expanded">
      <span acSelectValue placeholder="Pick a fruit"></span>
    </button>
    <div acSelectPopup [select]="select">
      <div acListbox [(value)]="value">
        <div acOption value="apple">Apple</div>
        <div acOption value="banana">Banana</div>
        <div acOption value="cherry">Cherry</div>
      </div>
    </div>
  `,
})
class Host {
  readonly disabled = signal(false);
  readonly expanded = signal(false);
  readonly value = signal<string | undefined>(undefined);
}

describe('AcSelect', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const trigger = root.querySelector<HTMLButtonElement>('[acSelect]')!;

    return {
      fixture,
      host: fixture.componentInstance,
      trigger,
      popup: root.querySelector<HTMLElement>('[acSelectPopup]')!,
      listbox: root.querySelector<HTMLElement>('[acListbox]')!,
      options: [...root.querySelectorAll<HTMLElement>('[acOption]')],
      press: (key: string) => {
        const event = new KeyboardEvent('keydown', { key, cancelable: true });
        trigger.dispatchEvent(event);
        fixture.detectChanges();
        return event;
      },
    };
  }

  it('is a combobox that owns a listbox in a popover', () => {
    const { trigger, popup, listbox } = setup();

    expect(trigger.getAttribute('role')).toBe('combobox');
    expect(trigger.getAttribute('type')).toBe('button');
    expect(trigger.getAttribute('aria-haspopup')).toBe('listbox');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-controls')).toBe(listbox.id);
    expect(trigger.getAttribute('popovertarget')).toBe(popup.id);
    expect(popup.getAttribute('popover')).toBe('auto');
    // The trigger keeps the focus, so the list is not a tab stop of its own.
    expect(listbox.getAttribute('tabindex')).toBe('-1');
  });

  it('anchors the popup to the trigger by name', () => {
    const { trigger, popup } = setup();
    const name = trigger.style.getPropertyValue('anchor-name');

    expect(name).toMatch(/^--ac-select-\d+$/);
    expect(popup.style.getPropertyValue('position-anchor')).toBe(name);
  });

  it('opens and closes on a click', () => {
    const { fixture, host, trigger } = setup();

    trigger.click();
    fixture.detectChanges();
    expect(host.expanded()).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    trigger.click();
    fixture.detectChanges();
    expect(host.expanded()).toBe(false);
  });

  it('opens on the keys a native select opens on, onto the first option', () => {
    const { host, trigger, options, press } = setup();

    const event = press('ArrowDown');

    expect(event.defaultPrevented).toBe(true);
    expect(host.expanded()).toBe(true);
    expect(trigger.getAttribute('aria-activedescendant')).toBe(options[0].id);
  });

  it('opens onto the selected option', () => {
    const { fixture, host, trigger, options, press } = setup();
    host.value.set('cherry');
    fixture.detectChanges();

    press('Enter');

    expect(trigger.getAttribute('aria-activedescendant')).toBe(options[2].id);
  });

  it('hands the keys to the list, and closes once one is picked', () => {
    const { host, trigger, options, press } = setup();

    press(' ');
    press('ArrowDown');
    expect(trigger.getAttribute('aria-activedescendant')).toBe(options[1].id);
    // Moving through the list of a select picks nothing by itself.
    expect(host.value()).toBeUndefined();

    press('Enter');

    expect(host.value()).toBe('banana');
    expect(host.expanded()).toBe(false);
    expect(trigger.hasAttribute('aria-activedescendant')).toBe(false);
  });

  it('closes on a clicked option, even the one already selected', () => {
    const { fixture, host, trigger, options } = setup();

    trigger.click();
    fixture.detectChanges();
    options[0].click();
    fixture.detectChanges();
    expect(host.value()).toBe('apple');
    expect(host.expanded()).toBe(false);

    trigger.click();
    fixture.detectChanges();
    options[0].click();
    fixture.detectChanges();
    expect(host.expanded()).toBe(false);
  });

  it('lays the popup over the trigger only where it is asked to and has something to align', () => {
    const { fixture, trigger, popup } = setup();

    expect(popup.classList).not.toContain('ac-select-popup-aligned');

    // A test's DOM has no layout: every size is zero, and nothing fits a window of no height.
    trigger.click();
    fixture.detectChanges();
    expect(popup.classList).not.toContain('ac-select-popup-aligned');
  });

  it('closes on Escape and on Tab', () => {
    const { host, press } = setup();

    press('ArrowDown');
    press('Escape');
    expect(host.expanded()).toBe(false);

    press('ArrowDown');
    const tab = press('Tab');
    expect(host.expanded()).toBe(false);
    // The focus still moves on.
    expect(tab.defaultPrevented).toBe(false);
  });

  it('follows the browser when it closes the popover itself', () => {
    const { fixture, host, trigger, popup } = setup();
    trigger.click();
    fixture.detectChanges();

    const toggle = new Event('toggle');
    Object.assign(toggle, { newState: 'closed', oldState: 'open' });
    popup.dispatchEvent(toggle);

    expect(host.expanded()).toBe(false);
  });

  it('does not open while disabled', () => {
    const { fixture, host, trigger, press } = setup();
    host.disabled.set(true);
    fixture.detectChanges();

    press('ArrowDown');

    expect(trigger.disabled).toBe(true);
    expect(host.expanded()).toBe(false);
  });
});
