// App
import { ComponentDocs } from '../docs/docs';

export const FORM_FIELD_DOCS: ComponentDocs = {
  api: [
    {
      importPath: '@h-k-dev/angular-components/form-field',
      symbols: [
        {
          name: 'AcFormField',
          kind: 'Component',
          selector: 'ac-form-field, [acFormField]',
        },
        {
          name: 'AcPrefix',
          kind: 'Directive',
          selector: '[acPrefix]',
          inputs: [
            { name: 'block', type: 'boolean', description: 'A full-width row above the control.' },
          ],
        },
        {
          name: 'AcSuffix',
          kind: 'Directive',
          selector: '[acSuffix]',
          inputs: [
            { name: 'block', type: 'boolean', description: 'A full-width row below the control.' },
          ],
        },
        {
          name: 'AcFormFieldControl',
          kind: 'Directive',
          description: 'For a control that is not an acInput. It must be focusable.',
          selector: '[acFormFieldControl]',
        },
      ],
    },
    {
      importPath: '@h-k-dev/angular-components/input',
      symbols: [
        {
          name: 'AcInput',
          kind: 'Directive',
          selector: 'input[acInput], textarea[acInput]',
          methods: [{ name: 'focus', type: '(options?: FocusOptions) => void' }],
        },
      ],
    },
  ],
  styling: {
    example: `/* A rounder search field. */
.search {
  --ac-form-field-radius: 9999px;
  --ac-form-field-corner-shape: 1;
}`,
    groups: [
      {
        title: 'Component tokens',
        description:
          'Read by the group, or by an input standing on its own. A component token always wins over the system token it stands in for.',
        tokens: [
          {
            name: '--ac-form-field-radius',
            fallback: '--ac-sys-radius-md, scaled up where squircle corners are supported',
            description: 'Corner radius of the group. Set here, it is used as given.',
          },
          {
            name: '--ac-form-field-corner-shape',
            fallback: '--ac-sys-corner-shape, then 2',
            description: 'Superellipse exponent of the group’s corners.',
          },
          {
            name: '--ac-form-field-icon-size',
            fallback: '4 × spacing (16px)',
            description: 'Size of prefix and suffix icons.',
          },
          {
            name: '--ac-input-radius',
            fallback: '--ac-sys-radius-md, scaled up where squircle corners are supported',
            description: 'Corner radius of an input outside a group.',
          },
          {
            name: '--ac-input-corner-shape',
            fallback: '--ac-sys-corner-shape, then 2',
            description: 'Superellipse exponent of an input outside a group.',
          },
        ],
      },
    ],
  },
};
