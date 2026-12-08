// Globals
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

// Components
import { AcListbox, AcOptionGroup, AcOptionGroupLabel } from './listbox';
import { AcOption } from './option';

@Component({
  imports: [
    // Components
    AcListbox,
    AcOption,
    AcOptionGroup,
    AcOptionGroupLabel,
  ],
  template: `
    <div acListbox [wrap]="wrap()" [selectionMode]="selectionMode()" [(value)]="value">
      <div acOptionGroup>
        <div acOptionGroupLabel>Fruit</div>
        <div acOption value="apple">Apple</div>
        <div acOption value="banana" disabled>Banana</div>
        <div acOption value="blueberry">Blueberry</div>
      </div>
      <div acOption value="cherry" label="Kirsche">Cherry</div>
    </div>
  `,
})
class Host {
  readonly wrap = signal(true);
  readonly selectionMode = signal<'follow' | 'explicit'>('explicit');
  readonly value = signal<string | undefined>(undefined);
}

describe('AcListbox', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const listbox = root.querySelector<HTMLElement>('[acListbox]')!;

    return {
      fixture,
      host: fixture.componentInstance,
      listbox,
      options: () => [...root.querySelectorAll<HTMLElement>('[acOption]')],
      active: () => root.querySelector<HTMLElement>('.ac-option-active')?.textContent?.trim(),
      press: (key: string) => {
        listbox.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }));
        fixture.detectChanges();
      },
    };
  }

  it('is a listbox of options, a tab stop that names its active option', () => {
    const { listbox, options, press } = setup();

    expect(listbox.getAttribute('role')).toBe('listbox');
    expect(listbox.getAttribute('tabindex')).toBe('0');
    expect(listbox.getAttribute('aria-orientation')).toBe('vertical');
    expect(options().every((option) => option.getAttribute('role') === 'option')).toBe(true);

    press('ArrowDown');

    expect(listbox.getAttribute('aria-activedescendant')).toBe(options()[0].id);
  });

  it('moves through the options that are not disabled, and wraps', () => {
    const { active, press } = setup();

    press('ArrowDown');
    expect(active()).toBe('Apple');

    press('ArrowDown');
    expect(active()).toBe('Blueberry');

    press('End');
    expect(active()).toBe('Cherry');

    press('ArrowDown');
    expect(active()).toBe('Apple');

    press('ArrowUp');
    expect(active()).toBe('Cherry');

    press('Home');
    expect(active()).toBe('Apple');
  });

  it('stops at the ends when it does not wrap', () => {
    const { fixture, host, active, press } = setup();
    host.wrap.set(false);
    fixture.detectChanges();

    press('End');
    press('ArrowDown');

    expect(active()).toBe('Cherry');
  });

  it('selects on Enter, Space or a click when explicit', () => {
    const { fixture, host, options, press } = setup();

    press('ArrowDown');
    expect(host.value()).toBeUndefined();

    press('Enter');
    expect(host.value()).toBe('apple');
    expect(options()[0].getAttribute('aria-selected')).toBe('true');

    options()[3].click();
    fixture.detectChanges();
    expect(host.value()).toBe('cherry');

    press('Home');
    press(' ');
    expect(host.value()).toBe('apple');
  });

  it('selects as it moves when following', () => {
    const { fixture, host, press } = setup();
    host.selectionMode.set('follow');
    fixture.detectChanges();

    press('ArrowDown');
    press('ArrowDown');

    expect(host.value()).toBe('blueberry');
  });

  it('leaves a disabled option alone', () => {
    const { host, options } = setup();

    options()[1].click();

    expect(options()[1].getAttribute('aria-disabled')).toBe('true');
    expect(host.value()).toBeUndefined();
  });

  it('finds an option by the letters typed, in its label before its text', () => {
    const { active, press } = setup();

    press('b');
    press('l');
    expect(active()).toBe('Blueberry');
  });

  it('searches the label where one is given', () => {
    const { active, press } = setup();

    press('k');

    expect(active()).toBe('Cherry');
  });

  it('names a group by its label', () => {
    const { fixture, listbox } = setup();
    fixture.detectChanges();
    const group = listbox.querySelector('[acOptionGroup]')!;
    const label = listbox.querySelector('[acOptionGroupLabel]')!;

    expect(group.getAttribute('role')).toBe('group');
    expect(group.getAttribute('aria-labelledby')).toBe(label.id);
  });
});
