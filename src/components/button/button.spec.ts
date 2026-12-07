// Globals
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

// Components
import { AC_BUTTON_CONFIG, AcButton } from './button';

@Component({
  imports: [
    // Components
    AcButton,
  ],
  template: `
    <button acButton id="plain">Plain</button>
    <button acButton id="custom" variant="outline" size="sm" type="submit">Custom</button>
    <a acButton id="link" href="#">Link</a>
    <button acButton id="disabled" disabled (click)="clicks.update(count)">Off</button>
    <button acButton id="interactive" disabled disabledInteractive (click)="clicks.update(count)">
      Off
    </button>
    <a acButton id="disabled-link" href="#" disabled (click)="clicks.update(count)">Off</a>
    <button acButton id="icons">
      <svg id="start"></svg>Text<svg id="end" acButtonIconEnd></svg>
    </button>
    <button acButton id="icon-only"><svg></svg></button>
    <button acButton id="busy" [showProgress]="busy()" (click)="clicks.update(count)">
      Save<i progressIndicator></i>
    </button>
  `,
})
class Host {
  readonly clicks = signal(0);
  readonly busy = signal(false);
  protected readonly count = (clicks: number) => clicks + 1;
}

describe('AcButton', () => {
  let clicks: Host['clicks'];

  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    clicks = fixture.componentInstance.clicks;
    return (id: string) => root.querySelector<HTMLElement>(`#${id}`)!;
  }

  it('uses the default variant and size', () => {
    const plain = setup()('plain');
    expect(plain.className).toBe('ac-button ac-button-default ac-button-size-default');
    expect(plain.hasAttribute('type')).toBe(false);
  });

  it('reflects variant and size', () => {
    const custom = setup()('custom');
    expect(custom.classList).toContain('ac-button-outline');
    expect(custom.classList).toContain('ac-button-size-sm');
  });

  it('wraps text in a label and keeps icons beside it', () => {
    const get = setup();
    const children = [...get('icons').children].map((child) => child.id || child.className);
    expect(children).toEqual(['start', 'ac-button-label', 'end']);
    expect(get('icons').querySelector('.ac-button-label')!.textContent).toBe('Text');
    expect(get('icon-only').querySelector('.ac-button-label')!.childNodes.length).toBe(0);
  });

  it('disables a native button with the native attribute only', () => {
    const disabled = setup()('disabled') as HTMLButtonElement;
    expect(disabled.disabled).toBe(true);
    expect(disabled.hasAttribute('aria-disabled')).toBe(false);
  });

  it('keeps a disabledInteractive button focusable, announced and inert', () => {
    const interactive = setup()('interactive') as HTMLButtonElement;
    expect(interactive.disabled).toBe(false);
    expect(interactive.getAttribute('aria-disabled')).toBe('true');

    interactive.click();
    expect(clicks()).toBe(0);
  });

  it('disables an anchor through aria-disabled, tabindex and swallowed clicks', () => {
    const link = setup()('disabled-link');
    expect(link.getAttribute('aria-disabled')).toBe('true');
    expect(link.getAttribute('tabindex')).toBe('-1');
    expect(link.hasAttribute('disabled')).toBe(false);

    link.click();
    expect(clicks()).toBe(0);
  });

  it('leaves aria and tabindex alone on an enabled button', () => {
    const plain = setup()('plain');
    expect(plain.hasAttribute('aria-disabled')).toBe(false);
    expect(plain.hasAttribute('tabindex')).toBe(false);
    expect(plain.hasAttribute('disabled')).toBe(false);
  });

  it('shows its progress indicator while busy, announced and inert', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const busy: HTMLElement = fixture.nativeElement.querySelector('#busy');
    expect(busy.hasAttribute('aria-busy')).toBe(false);
    expect(busy.querySelector('[progressIndicator]')).toBeNull();

    fixture.componentInstance.busy.set(true);
    fixture.detectChanges();
    busy.click();
    expect(busy.getAttribute('aria-busy')).toBe('true');
    expect(busy.querySelector('.ac-button-progress > [progressIndicator]')).not.toBeNull();
    expect(busy.hasAttribute('disabled')).toBe(false);
    expect(fixture.componentInstance.clicks()).toBe(0);

    fixture.componentInstance.busy.set(false);
    fixture.detectChanges();
    busy.click();
    expect(busy.querySelector('[progressIndicator]')).toBeNull();
    expect(fixture.componentInstance.clicks()).toBe(1);
  });

  it('takes defaults from AC_BUTTON_CONFIG without overriding explicit values', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: AC_BUTTON_CONFIG, useValue: { variant: 'ghost', size: 'xs', type: 'button' } },
      ],
    });
    const get = setup();

    expect(get('plain').className).toBe('ac-button ac-button-ghost ac-button-size-xs');
    expect(get('plain').getAttribute('type')).toBe('button');
    expect(get('custom').classList).toContain('ac-button-outline');
    expect(get('custom').getAttribute('type')).toBe('submit');
    expect(get('link').hasAttribute('type')).toBe(false);
  });
});
