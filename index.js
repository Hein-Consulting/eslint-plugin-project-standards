/**
 * Custom ESLint Plugin for Project Standards
 * Reads standards.checklist.json and enforces rules
 *
 * OPTIMIZED VERSION:
 * - Helper functions to reduce code duplication
 * - Pre-compiled regex for performance
 * - Early returns for disabled rules
 */

const fs = require('fs');
const path = require('path');

// Load standards checklist ONCE
let standards;
try {
  const checklistPath = path.join(__dirname, '../standards.checklist.json');
  standards = JSON.parse(fs.readFileSync(checklistPath, 'utf8'));
} catch (error) {
  console.error('Failed to load standards.checklist.json:', error.message);
  standards = {};
}

// ========== HELPER FUNCTIONS (Performance) ==========

/**
 * Extract className value from JSXAttribute node
 * @returns {string|null} className value or null
 */
function getClassNameValue(node) {
  if (
    node.name?.name === 'className' &&
    node.value?.type === 'Literal' &&
    typeof node.value.value === 'string'
  ) {
    return node.value.value;
  }
  return null;
}

/**
 * Check if attribute exists on node
 */
function hasAttribute(node, attrName, attrValue = null) {
  return node.attributes.some((attr) => {
    if (attr.type !== 'JSXAttribute' || attr.name.name !== attrName) return false;
    if (attrValue === null) return true;
    return attr.value?.value === attrValue;
  });
}

// ========== COMPILED REGEX (Performance) ==========
const REGEX = {
  hexColor: /\[#[0-9A-Fa-f]{6}\]/g,
  transitionClass: /transition-[\w\[\]]/,
  headingTag: /^h[1-6]$/,
};

module.exports = {
  rules: {
    /**
     * Rule: no-transition-all
     * Prevents usage of transition-all class
     */
    'no-transition-all': {
      meta: {
        type: 'problem',
        docs: {
          description: 'Disallow transition-all (causes text jumping and performance issues)',
          category: 'Best Practices',
          recommended: true,
        },
        messages: {
          noTransitionAll: 'Avoid "transition-all" - use specific properties: {{alternative}}',
        },
        fixable: 'code',
        schema: [],
      },
      create(context) {
        if (!standards?.motion?.rules?.['no-transition-all']?.enabled) return {};

        const alternative =
          standards.motion.rules['no-transition-all'].alternative ||
          'transition-[background,box-shadow,filter,transform]';

        return {
          JSXAttribute(node) {
            const classNames = getClassNameValue(node);
            if (!classNames) return;

            if (classNames.includes('transition-all')) {
              context.report({
                node,
                messageId: 'noTransitionAll',
                data: { alternative },
                fix: (fixer) =>
                  fixer.replaceText(
                    node.value,
                    `"${classNames.replace(/transition-all/g, alternative)}"`,
                  ),
              });
            }
          },
        };
      },
    },

    /**
     * Rule: no-hex-colors
     * Prevents direct hex color usage in favor of design tokens
     */
    'no-hex-colors': {
      meta: {
        type: 'problem',
        docs: {
          description: 'Disallow hex colors in className (use design tokens)',
          category: 'Best Practices',
          recommended: true,
        },
        messages: {
          noHexColors:
            'Avoid hex colors like "{{hexColor}}" - use design tokens (bg-brand-primary, bg-brand-secondary)',
        },
        schema: [],
      },
      create(context) {
        if (!standards?.brand?.rules?.['no-hex-use-design-tokens']?.enabled) return {};

        return {
          JSXAttribute(node) {
            const classNames = getClassNameValue(node);
            if (!classNames) return;

            const matches = classNames.match(REGEX.hexColor);
            if (matches) {
              context.report({
                node,
                messageId: 'noHexColors',
                data: { hexColor: matches[0] },
              });
            }
          },
        };
      },
    },

    /**
     * Rule: require-prefers-reduced-motion
     * Ensures motion-reduce:transition-none is present when using transitions
     */
    'require-prefers-reduced-motion': {
      meta: {
        type: 'problem',
        docs: {
          description: 'Require motion-reduce class when using transitions',
          category: 'Accessibility',
          recommended: true,
        },
        messages: {
          missingMotionReduce:
            'Transitions must include "motion-reduce:transition-none" for accessibility',
        },
        fixable: 'code',
        schema: [],
      },
      create(context) {
        if (!standards?.motion?.rules?.['prefers-reduced-motion']?.enabled) return {};

        return {
          JSXAttribute(node) {
            const classNames = getClassNameValue(node);
            if (!classNames) return;

            if (
              REGEX.transitionClass.test(classNames) &&
              !classNames.includes('motion-reduce:transition-none')
            ) {
              context.report({
                node,
                messageId: 'missingMotionReduce',
                fix: (fixer) =>
                  fixer.replaceText(node.value, `"${classNames} motion-reduce:transition-none"`),
              });
            }
          },
        };
      },
    },

    /**
     * Rule: require-img-alt
     * Ensures all images have alt text or proper role
     */
    'require-img-alt': {
      meta: {
        type: 'problem',
        docs: {
          description: 'Require alt text or role="presentation" on images',
          category: 'Accessibility',
          recommended: true,
        },
        messages: {
          missingAlt: 'Images must have alt text or role="presentation" with alt=""',
        },
        schema: [],
      },
      create(context) {
        if (!standards?.accessibility?.rules?.['img-alt-or-role']?.enabled) return {};

        return {
          JSXOpeningElement(node) {
            const tagName = node.name.name;
            if (tagName !== 'Image' && tagName !== 'img') return;

            if (!hasAttribute(node, 'alt') && !hasAttribute(node, 'role', 'presentation')) {
              context.report({ node, messageId: 'missingAlt' });
            }
          },
        };
      },
    },

    /**
     * Rule: no-native-heading
     * Prevents usage of <h1>-<h6> when Catalyst UI is available
     */
    'no-native-heading': {
      meta: {
        type: 'suggestion',
        docs: {
          description: 'Use Catalyst UI <Heading> instead of native <h1>-<h6>',
          category: 'Best Practices',
          recommended: true,
        },
        messages: {
          useHeadingComponent: 'Use <Heading level={{level}}> instead of <{{tag}}> (Catalyst UI)',
        },
        schema: [],
      },
      create(context) {
        if (!standards?.catalystUI?.enabled) return {};

        return {
          JSXOpeningElement(node) {
            const tagName = node.name.name;
            if (REGEX.headingTag.test(tagName)) {
              context.report({
                node,
                messageId: 'useHeadingComponent',
                data: { tag: tagName, level: tagName.charAt(1) },
              });
            }
          },
        };
      },
    },

    /**
     * Rule: require-section-aria-labelledby
     * Ensures all <section> elements have aria-labelledby
     */
    'require-section-aria-labelledby': {
      meta: {
        type: 'problem',
        docs: {
          description: 'Require aria-labelledby on section elements',
          category: 'Accessibility',
          recommended: true,
        },
        messages: {
          missingSectionAria: 'Sections must have aria-labelledby pointing to heading ID',
        },
        schema: [],
      },
      create(context) {
        if (!standards?.accessibility?.rules?.['aria-labelledby-on-sections']?.enabled) return {};

        return {
          JSXOpeningElement(node) {
            if (node.name.name === 'section' && !hasAttribute(node, 'aria-labelledby')) {
              context.report({ node, messageId: 'missingSectionAria' });
            }
          },
        };
      },
    },

    /**
     * Rule: no-img-element
     * Prevents usage of native <img> tags - use Next.js <Image> instead
     */
    'no-img-element': {
      meta: {
        type: 'problem',
        docs: {
          description: 'Disallow native <img> tags – use next/image instead',
          category: 'Performance',
          recommended: true,
        },
        messages: {
          useNextImage: 'Use <Image> from next/image instead of native <img> tag.',
        },
        schema: [],
      },
      create(context) {
        if (!standards?.performance?.rules?.['use-next-image']?.enabled) return {};

        return {
          JSXOpeningElement(node) {
            if (node.name.name === 'img') {
              context.report({ node, messageId: 'useNextImage' });
            }
          },
        };
      },
    },

    /**
     * Rule: require-aria-required
     * Ensures required form fields have aria-required="true"
     */
    'require-aria-required': {
      meta: {
        type: 'problem',
        docs: {
          description: 'Required fields must have aria-required="true"',
          category: 'Accessibility',
          recommended: true,
        },
        messages: {
          missingAriaRequired: 'This required field is missing aria-required="true".',
        },
        schema: [],
      },
      create(context) {
        if (!standards?.accessibility?.rules?.['aria-required']?.enabled) return {};

        return {
          JSXOpeningElement(node) {
            if (hasAttribute(node, 'required') && !hasAttribute(node, 'aria-required')) {
              context.report({ node, messageId: 'missingAriaRequired' });
            }
          },
        };
      },
    },

    /**
     * Rule: motion-div-requires-reduce
     * Ensures motion.div has motion-reduce fallback
     */
    'motion-div-requires-reduce': {
      meta: {
        type: 'problem',
        docs: {
          description: 'motion.div requires motion-reduce fallback class',
          category: 'Accessibility',
          recommended: true,
        },
        messages: {
          missingReduce: 'motion.div must include "motion-reduce:transition-none" for A11y.',
        },
        schema: [],
      },
      create(context) {
        if (!standards?.motion?.rules?.['prefers-reduced-motion']?.enabled) return {};

        return {
          JSXOpeningElement(node) {
            if (node.name.type !== 'JSXMemberExpression') return;
            if (node.name.object.name !== 'motion' || node.name.property.name !== 'div') return;

            const classAttr = node.attributes.find(
              (attr) => attr.type === 'JSXAttribute' && attr.name.name === 'className',
            );

            const classValue = classAttr?.value;
            if (
              classValue?.type === 'Literal' &&
              typeof classValue.value === 'string' &&
              !classValue.value.includes('motion-reduce:transition-none')
            ) {
              context.report({ node, messageId: 'missingReduce' });
            }
          },
        };
      },
    },

    /**
     * Rule: tailwind-class-order
     * Suggests alphabetical sorting of Tailwind classes (enforced by Prettier)
     */
    'tailwind-class-order': {
      meta: {
        type: 'suggestion',
        docs: {
          description: 'Tailwind classes should be sorted alphabetically (enforced by Prettier)',
          category: 'Code Style',
          recommended: false,
        },
        messages: {
          unsortedClasses: 'Tailwind classes are not sorted. Use Prettier with tailwind plugin.',
        },
        schema: [],
      },
      create(context) {
        if (!standards?.codeQuality?.rules?.['tailwind-class-order']?.enabled) return {};

        return {
          JSXAttribute(node) {
            const classNames = getClassNameValue(node);
            if (!classNames) return;

            const classList = classNames.trim().split(/\s+/);
            const sorted = [...classList].sort();
            if (JSON.stringify(classList) !== JSON.stringify(sorted)) {
              context.report({ node, messageId: 'unsortedClasses' });
            }
          },
        };
      },
    },
  },
};
