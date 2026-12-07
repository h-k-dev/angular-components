// Globals
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

// Forms
import { FormField, FormRoot, email, form, required } from '@angular/forms/signals';

// Material
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';

// Angular Components
import { AcButton } from '@h-k-dev/angular-components/button';
import { AcFormField, AcPrefix, AcSuffix } from '@h-k-dev/angular-components/form-field';
import { AcInput } from '@h-k-dev/angular-components/input';

/** A signal form submitted from inside a form field, its button busy while it is sent. */
@Component({
  selector: 'dev-subscribe-example',
  imports: [
    // Forms
    FormField,
    FormRoot,

    // Material
    MatIcon,
    MatProgressSpinner,

    // Angular Components
    AcButton,
    AcFormField,
    AcInput,
    AcPrefix,
    AcSuffix,
  ],
  templateUrl: './subscribe-example.html',
  styleUrl: './subscribe-example.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubscribeExample {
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
