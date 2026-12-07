import { NgTemplateOutlet } from '@angular/common';
import { FormField, FormRoot, email, form, required } from '@angular/forms/signals';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { AcButton } from '@h-k-dev/angular-components/button';
import { AcInput } from '@h-k-dev/angular-components/input';
import { AcInputGroup, AcPrefix, AcSuffix } from '@h-k-dev/angular-components/input-group';

@Component({
  selector: 'dev-input-group-demo',
  imports: [
    FormField,
    FormRoot,
    MatIcon,
    MatProgressSpinner,
    NgTemplateOutlet,
    AcInputGroup,
    AcInput,
    AcButton,
    AcPrefix,
    AcSuffix,
  ],
  templateUrl: './input-group-demo.html',
  styleUrl: '../demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputGroupDemo {
  protected readonly maxLength = 280;
  protected readonly post = signal('');
  protected readonly remaining = computed(() => this.maxLength - this.post().length);
  protected readonly themed = signal(false);

  /** The address the last submission was accepted for. */
  protected readonly subscribed = signal('');

  protected readonly subscription = signal({ email: '' });

  protected readonly subscribe = form(
    this.subscription,
    (path) => {
      required(path.email, { message: 'Enter your email.' });
      email(path.email, { message: 'That is not an email address.' });
    },
    {
      submission: {
        // Stands in for a request: slow enough to see the progress indicator, and it refuses
        // one address to show an error coming back from the server.
        action: async (field) => {
          const address = field.email().value();
          await new Promise((resolve) => setTimeout(resolve, 1500));
          if (address.startsWith('taken@')) {
            return [{ kind: 'server', fieldTree: field.email, message: 'Already subscribed.' }];
          }
          this.subscribed.set(address);
          return undefined;
        },
      },
    },
  );
}
