import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ButtonDemo } from './button/button-demo';
import { InputGroupDemo } from './input-group/input-group-demo';

@Component({
  imports: [ButtonDemo, InputGroupDemo],
  selector: 'dev-root',
  template: '<dev-button-demo /><dev-input-group-demo />',
  styles: ':host { display: flex; flex-wrap: wrap; justify-content: center; align-items: start; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
