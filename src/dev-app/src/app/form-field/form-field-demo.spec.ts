// Globals
import { TestBed } from '@angular/core/testing';

// App
import { FormFieldDemo } from './form-field-demo';

describe('FormFieldDemo', () => {
  it('counts down the characters left as the post is typed', async () => {
    const fixture = TestBed.createComponent(FormFieldDemo);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const post = element.querySelector('textarea')!;

    expect(element.textContent).toContain('280 characters left');

    post.value = 'Hello';
    post.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(element.textContent).toContain('275 characters left');
  });
});
