// App
import { ComponentDocs } from '../docs/docs';

export const BUTTON_DOCS: ComponentDocs = {
  api: [
    {
      importPath: '@h-k-dev/angular-components/button',
      symbols: [
        {
          name: 'AcButton',
          kind: 'Component',
          selector: 'button[acButton], a[acButton]',
          inputs: [
            {
              name: 'variant',
              type: "'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'",
            },
            {
              name: 'size',
              type: "'default' | 'xs' | 'sm' | 'lg' | 'icon' | 'icon-xs' | 'icon-sm' | 'icon-lg'",
            },
            { name: 'disabled', type: 'boolean', description: 'Works on anchors too.' },
            {
              name: 'disabledInteractive',
              type: 'boolean',
              description: 'Stays focusable and hoverable while disabled.',
            },
            {
              name: 'showProgress',
              type: 'boolean',
              description: 'Shows the progressIndicator in place of the content.',
            },
            { name: 'tabindex', type: 'number' },
          ],
          content: [
            {
              name: 'svg, img, mat-icon, ng-icon, lucide-icon, .material-icons, .material-symbols-*',
              description: 'An icon, before the label.',
            },
            { name: '[acButtonIcon]', description: 'Any other element as an icon.' },
            { name: '[acButtonIconEnd]', description: 'An icon after the label.' },
            { name: '[progressIndicator]', description: 'Shown while showProgress is set.' },
          ],
        },
        {
          name: 'AC_BUTTON_CONFIG',
          kind: 'Injection token',
          description: 'Defaults for every acButton below the provider.',
          declaration: 'const AC_BUTTON_CONFIG: InjectionToken<AcButtonConfig>',
        },
      ],
    },
  ],
  styling: {
    example: `/* Pill-shaped, round-cornered buttons inside the toolbar only. */
.toolbar {
  --ac-button-radius: 9999px;
  --ac-button-corner-shape: 1;
}`,
    groups: [
      {
        title: 'Component tokens',
        description:
          'Read by the button alone. A component token always wins over the system token it stands in for.',
        tokens: [
          {
            name: '--ac-button-radius',
            fallback: '--ac-sys-radius-md, scaled up where squircle corners are supported',
            description: 'Corner radius. Set here, it is used as given and never scaled.',
          },
          {
            name: '--ac-button-corner-shape',
            fallback: '--ac-sys-corner-shape, then 2',
            description: 'Superellipse exponent of the corners; 1 is an ordinary round corner.',
          },
          {
            name: '--ac-button-icon-size',
            fallback: '4 × spacing (16px); 3 × spacing in xs buttons',
            description: 'Size of the icons inside the button.',
          },
          {
            name: '--ac-button-press-offset',
            fallback: '1px',
            description: 'How far the button sinks while pressed; 0 turns it off.',
          },
        ],
      },
    ],
  },
};
