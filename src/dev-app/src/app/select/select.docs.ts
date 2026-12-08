// App
import { ComponentDocs } from '../docs/docs';

export const SELECT_DOCS: ComponentDocs = {
  api: [
    {
      importPath: '@h-k-dev/angular-components/select',
      symbols: [
        {
          name: 'AcSelect',
          kind: 'Component',
          description:
            'The trigger. Shaped after ngCombobox of @angular/aria; the popup is a popover placed by CSS anchor positioning.',
          selector: 'button[acSelect]',
          inputs: [
            {
              name: 'expanded',
              type: 'boolean',
              description: 'Two-way: whether the popup is open.',
            },
            { name: 'size', type: "'default' | 'sm'" },
            { name: 'disabled', type: 'boolean' },
          ],
          methods: [
            { name: 'open', type: '() => void' },
            { name: 'close', type: '() => void' },
            { name: 'toggle', type: '() => void' },
            {
              name: 'displayValue',
              type: 'Signal<string>',
              description: 'The label of the selected option.',
            },
          ],
        },
        {
          name: 'AcSelectPopup',
          kind: 'Directive',
          description: 'Holds an acListbox.',
          selector: '[acSelectPopup]',
          inputs: [
            {
              name: 'select',
              type: 'AcSelect',
              description: 'Required: the trigger it opens from.',
            },
            { name: 'id', type: 'string' },
          ],
        },
        {
          name: 'AcSelectValue',
          kind: 'Component',
          description: 'Inside the trigger: the selected label, or the placeholder.',
          selector: '[acSelectValue]',
          inputs: [{ name: 'placeholder', type: 'string' }],
        },
      ],
    },
    {
      importPath: '@h-k-dev/angular-components/listbox',
      symbols: [
        {
          name: 'AcListbox',
          kind: 'Component',
          description:
            'Shaped after ngListbox, for a single selection. Works on its own too, as a tab stop.',
          selector: '[acListbox]',
          inputs: [
            { name: 'value', type: 'V | undefined', description: 'Two-way: the selected value.' },
            { name: 'orientation', type: "'vertical' | 'horizontal'" },
            { name: 'wrap', type: 'boolean', description: 'Defaults to true.' },
            {
              name: 'selectionMode',
              type: "'follow' | 'explicit'",
              description: 'Explicit inside a select; follow on its own.',
            },
            {
              name: 'typeaheadDelay',
              type: 'number',
              description: 'Milliseconds. Defaults to 500.',
            },
            { name: 'disabled', type: 'boolean' },
            { name: 'readonly', type: 'boolean' },
            { name: 'tabindex', type: 'number' },
            { name: 'id', type: 'string' },
            {
              name: 'commit',
              type: 'OutputEmitterRef<AcOption<V>>',
              description: 'An option was picked by click, Enter or Space.',
            },
          ],
          methods: [
            { name: 'activeDescendant', type: 'Signal<string | undefined>' },
            { name: 'selectedOption', type: 'Signal<AcOption<V> | undefined>' },
            { name: 'scrollActiveItemIntoView', type: '(options?: ScrollIntoViewOptions) => void' },
            { name: 'gotoFirst', type: '() => void' },
            { name: 'gotoIndex', type: '(index: number) => void' },
            { name: 'gotoSelected', type: '() => void' },
            {
              name: 'handleKeydown',
              type: '(event: KeyboardEvent) => boolean',
              description: 'For whatever holds the focus on the list’s behalf.',
            },
          ],
        },
        {
          name: 'AcOption',
          kind: 'Component',
          selector: '[acOption]',
          inputs: [
            { name: 'value', type: 'V', description: 'Required.' },
            {
              name: 'label',
              type: 'string',
              description: 'Searched by typing and shown by the select. Defaults to the text.',
            },
            { name: 'disabled', type: 'boolean' },
            { name: 'id', type: 'string' },
          ],
          methods: [
            { name: 'active', type: 'Signal<boolean>' },
            { name: 'selected', type: 'Signal<boolean>' },
          ],
        },
        {
          name: 'AcOptionGroup',
          kind: 'Directive',
          selector: '[acOptionGroup]',
        },
        {
          name: 'AcOptionGroupLabel',
          kind: 'Directive',
          selector: '[acOptionGroupLabel]',
        },
        {
          name: 'AcListboxSeparator',
          kind: 'Directive',
          selector: '[acListboxSeparator]',
        },
      ],
    },
  ],
  styling: {
    example: `/* A taller list in one place. */
.countries {
  --ac-select-popup-max-block-size: 32rem;
}`,
    groups: [
      {
        title: 'Component tokens',
        description:
          'Set them on the trigger, the popup or any ancestor. The popup is not inside the trigger, so a token meant for both goes on something that holds both.',
        tokens: [
          {
            name: '--ac-select-radius',
            fallback: '--ac-sys-radius-md, scaled up where squircle corners are supported',
            description: 'Corner radius of the trigger.',
          },
          {
            name: '--ac-select-corner-shape',
            fallback: '--ac-sys-corner-shape, then 2',
            description: 'Superellipse exponent of the trigger’s corners.',
          },
          {
            name: '--ac-select-icon-size',
            fallback: '4 × spacing (16px)',
            description: 'Size of the chevron and of icons in the trigger.',
          },
          {
            name: '--ac-select-popup-radius',
            fallback: '--ac-sys-radius-md, scaled up where squircle corners are supported',
            description: 'Corner radius of the popup.',
          },
          {
            name: '--ac-select-popup-max-block-size',
            fallback: '24rem, and never more than the window less 2rem',
            description: 'How tall the popup grows before it scrolls.',
          },
          {
            name: '--ac-option-radius',
            fallback: '--ac-sys-radius-sm, scaled up where squircle corners are supported',
            description: 'Corner radius of an option’s highlight.',
          },
          {
            name: '--ac-option-icon-size',
            fallback: '4 × spacing (16px)',
            description: 'Size of the check and of icons in an option.',
          },
        ],
      },
    ],
  },
};
