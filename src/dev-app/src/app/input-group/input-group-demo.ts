import { NgTemplateOutlet } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { AcButton } from '@h-k-dev/angular-components/button';
import { AcInput } from '@h-k-dev/angular-components/input';
import { AcInputGroup, AcPrefix, AcSuffix } from '@h-k-dev/angular-components/input-group';

@Component({
  selector: 'dev-input-group-demo',
  imports: [MatIcon, NgTemplateOutlet, AcInputGroup, AcInput, AcButton, AcPrefix, AcSuffix],
  templateUrl: './input-group-demo.html',
  styleUrl: '../demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputGroupDemo {
  protected readonly maxLength = 280;
  protected readonly post = signal('');
  protected readonly remaining = computed(() => this.maxLength - this.post().length);
  protected readonly themed = signal(false);
}
