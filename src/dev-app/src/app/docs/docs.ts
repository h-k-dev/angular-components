/** A property, method or content slot of a documented symbol. */
export interface DocsMember {
  name: string;
  /** Written out in full: a union's members, not the name of its alias. */
  type?: string;
  /** Only what the name and type do not already say. */
  description?: string;
}

/** A component, directive, token or type as the API tab lists it. */
export interface DocsSymbol {
  name: string;
  kind: 'Component' | 'Directive' | 'Injection token' | 'Type';
  /** Only what the name does not already say. */
  description?: string;
  selector?: string;
  /** The declaration, for tokens and types. */
  declaration?: string;
  inputs?: DocsMember[];
  methods?: DocsMember[];
  /** Content the symbol projects, by the selector that picks it. */
  content?: DocsMember[];
}

/** One import path and what it exports. */
export interface DocsEntryPoint {
  importPath: string;
  symbols: DocsSymbol[];
}

export interface DocsToken {
  name: string;
  /** What the token falls back to, in order, when nothing sets it. */
  fallback: string;
  description: string;
}

export interface DocsTokenGroup {
  title: string;
  description: string;
  tokens: DocsToken[];
}

/** Everything the API and Styling tabs of a component's page show. */
export interface ComponentDocs {
  api: DocsEntryPoint[];
  styling: {
    /** A selector-scoped override, shown as the way in. */
    example: string;
    groups: DocsTokenGroup[];
  };
}

/** The system tokens every component reads, with the Material token each falls back to. */
const SYSTEM_COLOR_TOKENS: DocsToken[] = [
  token('background', 'surface', 'light-dark(#fff, #0a0a0a)', 'Fill of outlined controls.'),
  token('foreground', 'on-surface', 'light-dark(#0a0a0a, #fafafa)', 'Text.'),
  token(
    'muted-foreground',
    'on-surface-variant',
    'light-dark(#737373, #a1a1a1)',
    'Placeholders, prefixes and suffixes, quiet buttons.',
  ),
  token('primary', 'primary', 'light-dark(#171717, #e5e5e5)', 'Fill of the default button.'),
  token('primary-foreground', 'on-primary', 'light-dark(#fafafa, #171717)', 'Text on primary.'),
  token('secondary', 'secondary-container', 'light-dark(#f5f5f5, #262626)', 'Secondary fill.'),
  token(
    'secondary-foreground',
    'on-secondary-container',
    'light-dark(#171717, #fafafa)',
    'Text on secondary.',
  ),
  token('accent', 'surface-container-high', 'light-dark(#f5f5f5, #262626)', 'Hover fill.'),
  token('accent-foreground', 'on-surface', 'light-dark(#171717, #fafafa)', 'Text on accent.'),
  token('destructive', 'error', 'light-dark(#e7000b, #ff6467)', 'Destructive and invalid.'),
  token('input', 'outline', 'light-dark(#e5e5e5, rgb(255 255 255 / 15%))', 'Control borders.'),
  token('ring', 'primary', 'light-dark(#a1a1a1, #737373)', 'Focus ring and focused border.'),
];

/** The base tokens the rest are computed from. They have no Material counterpart. */
const SYSTEM_BASE_TOKENS: DocsToken[] = [
  base('spacing', '0.25rem', 'The unit every size and padding is a multiple of.'),
  base('radius', '0.625rem', 'The base radius; the sm, md, lg and xl steps are offsets of it.'),
  base('corner-shape', '2', 'Superellipse exponent of the corners: 2 is a squircle, 1 is round.'),
  base(
    'shadow-xs',
    '0 1px 2px 0 rgb(0 0 0 / 5%)',
    'The faint shadow under fields and outline buttons. Not taken from Material’s elevation.',
  ),
  base(
    'text-input',
    'clamp(0.875rem, (48rem - 100vw) * 9999, 1rem)',
    'Text typed into inputs and fields: 1rem in a window under 48rem, so iOS Safari does not zoom on focus, and 0.875rem from there up.',
  ),
  base(
    'shadow-md',
    '0 4px 6px -1px rgb(0 0 0 / 10%), 0 2px 4px -2px rgb(0 0 0 / 10%)',
    'The shadow under what floats above the page: a select’s popup.',
  ),
  base('duration', '150ms', 'Length of state transitions.'),
  base('easing', 'cubic-bezier(0.4, 0, 0.2, 1)', 'Curve of state transitions.'),
];

/** The system tokens as the Theming page lists them: they belong to the app, not a component. */
export const SYSTEM_TOKEN_GROUPS: DocsTokenGroup[] = [
  {
    title: 'Colour tokens',
    description:
      'Each falls back to the Material token of the same meaning, then a built-in value.',
    tokens: SYSTEM_COLOR_TOKENS,
  },
  {
    title: 'Base tokens',
    description: 'Sizes, corners and motion are computed from these.',
    tokens: SYSTEM_BASE_TOKENS,
  },
];

function token(name: string, material: string, fallback: string, description: string): DocsToken {
  return {
    name: `--ac-sys-${name}`,
    fallback: `--mat-sys-${material}, then ${fallback}`,
    description,
  };
}

function base(name: string, fallback: string, description: string): DocsToken {
  return { name: `--ac-sys-${name}`, fallback, description };
}
