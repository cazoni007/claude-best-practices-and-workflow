/** @type {import('stylelint').Config} */
const config = {
  extends: ['stylelint-config-standard'],
  rules: {
    // CSS Modules: classes are read from TS as styles.myClass
    'selector-class-pattern': [
      '^[a-z][a-zA-Z0-9]*$',
      { message: 'Use camelCase class names (CSS Modules)' },
    ],
    // min-width instead of (width >= ...): iOS 15 and older don't understand range syntax
    'media-feature-range-notation': 'prefix',
    // Allows the fluid type scale names (--step--1, --step-0, ...)
    'custom-property-pattern': '^[a-z0-9]+(-{1,2}[a-z0-9]+)*$',
    // !important only with a documented stylelint-disable comment
    'declaration-no-important': true,
    // rem instead of px; border and outline widths are the exception (crisp lines)
    'unit-disallowed-list': [
      ['px'],
      {
        ignoreProperties: {
          px: [
            'border',
            '/^border-(top|right|bottom|left|block|inline)(-(start|end))?$/',
            '/^border(-.+)?-width$/',
            'outline',
            'outline-width',
          ],
        },
      },
    ],
    // Mobile first, and only the breakpoints of src/lib/breakpoints.ts
    'media-feature-name-disallowed-list': ['max-width', 'width'],
    'media-feature-name-value-allowed-list': {
      'min-width': ['35rem', '40rem', '48rem', '60rem'],
    },
  },
  overrides: [
    {
      // Global (non-module) classes used as plain strings in markup: HTML kebab-case
      files: ['src/app/globals.css'],
      rules: { 'selector-class-pattern': '^[a-z][a-z0-9]*(-[a-z0-9]+)*$' },
    },
  ],
};

export default config;
