// App
import { Highlighter } from './highlighter';

/** Stands in for Shiki in tests, whose WebAssembly engine does not load under jsdom. */
export const HIGHLIGHTER_STUB = {
  provide: Highlighter,
  useValue: {
    highlight: async (code: string) => `<pre class="shiki">${code}</pre>`,
  },
};
