// Globals
import { DOCUMENT, Service, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

// CDK
import { BreakpointObserver } from '@angular/cdk/layout';

// Library
import { map } from 'rxjs';

/** At this width and below the shell drops its side column: the navigation
    becomes a drawer and the demo takes the whole screen. Inclusive. */
export const COMPACT_MAX_WIDTH = 1024;

const COMPACT = `(max-width: ${COMPACT_MAX_WIDTH}px)`;
const TOUCH = '(hover: none) and (pointer: coarse)';

/** The viewport's breakpoints as signals — the CDK's BreakpointObserver,
    app-wide, so every page reads the same thresholds. */
@Service()
export class Viewport {
  readonly #breakpoints = inject(BreakpointObserver);
  readonly #document = inject(DOCUMENT);

  /** No wider than {@link COMPACT_MAX_WIDTH}. */
  readonly compact = this.#matches(COMPACT);

  /** A finger is the main pointer — no hover, a coarse aim: a phone or a
      tablet, at any width. Not {@link compact}: a narrow desktop window
      still has a mouse. */
  readonly touch = this.#matches(TOUCH);

  /** This browser draws on a real GPU: a WebGL context that refuses a
      software renderer (`failIfMajorPerformanceCaveat`). Where it has none,
      a blur over the page is painted by the CPU on every frame — the
      effects that cost that much fall back to their plain look. Asked the
      first time it is read, once; the context is let go again at once. */
  readonly gpu = computed(() => hasGpu(this.#document));

  #matches(query: string) {
    return toSignal(this.#breakpoints.observe(query).pipe(map((state) => state.matches)), {
      initialValue: this.#breakpoints.isMatched(query),
    });
  }
}

function hasGpu(document: Document) {
  try {
    const canvas = document.createElement('canvas');
    const options: WebGLContextAttributes = { failIfMajorPerformanceCaveat: true };
    const gl = canvas.getContext('webgl2', options) ?? canvas.getContext('webgl', options);
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}
