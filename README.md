# ESLint Plugin: Project Standards

Custom ESLint plugin that enforces project-specific standards from `standards.checklist.json`.

## Features

- **10 Custom Rules** enforcing accessibility, performance, and code quality
- **Dynamic Configuration** - reads from `standards.checklist.json`
- **Auto-fixable** - 3 rules support `--fix`
- **Performance Optimized** - Helper functions, pre-compiled regex

## Installation

### Local Development (Current Setup)

```bash
# Already installed via npm link
npm link ./eslint-plugin-local
```

### From Private GitHub Repo

```bash
npm install git+https://github.com/marcushein/eslint-plugin-project-standards.git
```

### From Local Path

```json
// package.json
{
  "devDependencies": {
    "eslint-plugin-local": "file:./eslint-plugin-local"
  }
}
```

## Rules

### 1. `no-transition-all` (error, fixable)

Prevents `transition-all` class - use specific properties instead.

**Standards Check:** `motion.rules.no-transition-all.enabled`

```jsx
// ❌ Bad
<div className="transition-all duration-200" />

// ✅ Good (auto-fixed)
<div className="transition-[background,box-shadow,filter,transform] duration-200" />
```

### 2. `no-hex-colors` (error)

Prevents hex colors in Tailwind classes - use design tokens.

**Standards Check:** `brand.rules.no-hex-use-design-tokens.enabled`

```jsx
// ❌ Bad
<div className="bg-[#502BF5]" />

// ✅ Good
<div className="bg-brand-primary" />
```

### 3. `require-prefers-reduced-motion` (error, fixable)

Requires `motion-reduce:transition-none` on transitions.

**Standards Check:** `motion.rules.prefers-reduced-motion.enabled`

```jsx
// ❌ Bad
<div className="transition-opacity duration-200" />

// ✅ Good (auto-fixed)
<div className="transition-opacity duration-200 motion-reduce:transition-none" />
```

### 4. `require-img-alt` (error)

Requires alt text or `role="presentation"` on images.

**Standards Check:** `accessibility.rules.img-alt-or-role.enabled`

```jsx
// ❌ Bad
<Image src="/logo.png" />

// ✅ Good
<Image src="/logo.png" alt="Company logo" />
<Image src="/decoration.png" role="presentation" alt="" />
```

### 5. `no-native-heading` (warn)

Suggests Catalyst UI `<Heading>` instead of native `<h1>-<h6>`.

**Standards Check:** `catalystUI.enabled`

```jsx
// ⚠️ Warning
<h2>Title</h2>

// ✅ Good
<Heading level={2}>Title</Heading>
```

### 6. `require-section-aria-labelledby` (error)

Requires `aria-labelledby` on `<section>` elements.

**Standards Check:** `accessibility.rules.aria-labelledby-on-sections.enabled`

```jsx
// ❌ Bad
<section>
  <h2>Features</h2>
</section>

// ✅ Good
<section aria-labelledby="features-heading">
  <h2 id="features-heading">Features</h2>
</section>
```

### 7. `no-img-element` (error)

Prevents native `<img>` - use Next.js `<Image>` instead.

**Standards Check:** `performance.rules.use-next-image.enabled`

```jsx
// ❌ Bad
<img src="/photo.jpg" alt="Photo" />

// ✅ Good
<Image src="/photo.jpg" alt="Photo" width={800} height={600} />
```

### 8. `require-aria-required` (error)

Requires `aria-required="true"` on required form fields.

**Standards Check:** `accessibility.rules.aria-required.enabled`

```jsx
// ❌ Bad
<input type="text" required />

// ✅ Good
<input type="text" required aria-required="true" />
```

### 9. `motion-div-requires-reduce` (error)

Requires `motion-reduce:transition-none` on `motion.div`.

**Standards Check:** `motion.rules.prefers-reduced-motion.enabled`

```jsx
// ❌ Bad
<motion.div className="opacity-100" />

// ✅ Good
<motion.div className="opacity-100 motion-reduce:transition-none" />
```

### 10. `tailwind-class-order` (warn)

Suggests alphabetical sorting of Tailwind classes (enforced by Prettier).

**Standards Check:** `codeQuality.rules.tailwind-class-order.enabled`

```jsx
// ⚠️ Warning
<div className="text-white bg-blue-500" />

// ✅ Good (Prettier auto-sorts)
<div className="bg-blue-500 text-white" />
```

## Configuration

### ESLint Config (Flat Config)

```javascript
// eslint.config.mjs
import localPlugin from './eslint-plugin-local/index.js';

export default [
  {
    plugins: {
      local: localPlugin,
    },
    rules: {
      'local/no-transition-all': 'error',
      'local/no-hex-colors': 'error',
      'local/require-prefers-reduced-motion': 'error',
      'local/require-img-alt': 'error',
      'local/no-native-heading': 'warn',
      'local/require-section-aria-labelledby': 'error',
      'local/no-img-element': 'error',
      'local/require-aria-required': 'error',
      'local/motion-div-requires-reduce': 'error',
      'local/tailwind-class-order': 'warn',
    },
  },
];
```

### Standards Checklist

Create `standards.checklist.json` at project root:

```json
{
  "meta": {
    "version": "1.0.1",
    "lastUpdated": "2025-12-04"
  },
  "catalystUI": {
    "enabled": true
  },
  "accessibility": {
    "rules": {
      "img-alt-or-role": { "enabled": true },
      "aria-labelledby-on-sections": { "enabled": true },
      "aria-required": { "enabled": true }
    }
  },
  "motion": {
    "rules": {
      "no-transition-all": {
        "enabled": true,
        "alternative": "transition-[background,box-shadow,filter,transform]"
      },
      "prefers-reduced-motion": { "enabled": true }
    }
  },
  "brand": {
    "rules": {
      "no-hex-use-design-tokens": { "enabled": true }
    }
  },
  "performance": {
    "rules": {
      "use-next-image": { "enabled": true }
    }
  },
  "codeQuality": {
    "rules": {
      "tailwind-class-order": { "enabled": true }
    }
  }
}
```

## Development

### File Structure

```
eslint-plugin-local/
├── index.js          # Main plugin file (467 lines)
├── package.json      # Package metadata
└── README.md         # This file
```

### Performance Features

- **Helper Functions**: `getClassNameValue()`, `hasAttribute()` reduce duplication
- **Pre-compiled Regex**: `REGEX` object compiled once at load time
- **Early Returns**: Disabled rules skip processing immediately
- **Minimal Overhead**: ~47% less code vs. original implementation

### Auto-fix Support

3 rules support `eslint --fix`:

1. `no-transition-all` - Replaces with specific properties
2. `require-prefers-reduced-motion` - Adds motion-reduce class
3. (Prettier handles `tailwind-class-order`)

## Usage

```bash
# Run linting
npm run lint

# Auto-fix issues
npm run lint:fix

# Check specific file
npx eslint src/app/page.tsx
```

## Tech Stack

- **ESLint 9** (Flat Config)
- **Node.js** (CommonJS module)
- **Dynamic JSON Loading** (reads standards.checklist.json at runtime)

## License

Private - Internal use only

## Author

Marcus Hein

## Version History

### 1.0.0 (2025-12-04)

- Initial release
- 10 custom rules
- Performance optimizations
- Auto-fix support
