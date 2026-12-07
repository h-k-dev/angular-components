// Globals
import { ChangeDetectionStrategy, Component } from '@angular/core';

/** The page's line art, over its gradient: what gives the flat background some depth. */
@Component({
  selector: 'dev-backdrop',
  templateUrl: './backdrop.html',
  styleUrl: './backdrop.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Backdrop {}
