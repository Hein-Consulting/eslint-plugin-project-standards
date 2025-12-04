# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-12-04

### Added

- Initial release of ESLint Plugin Project Standards
- 10 custom rules enforcing project standards:
  - `no-transition-all` - Prevents transition-all (fixable)
  - `no-hex-colors` - Enforces design tokens
  - `require-prefers-reduced-motion` - A11y for animations (fixable)
  - `require-img-alt` - Image accessibility
  - `no-native-heading` - Catalyst UI compliance (warning)
  - `require-section-aria-labelledby` - Section accessibility
  - `no-img-element` - Next.js Image optimization
  - `require-aria-required` - Form accessibility
  - `motion-div-requires-reduce` - Framer Motion accessibility
  - `tailwind-class-order` - Code style (warning)

### Performance

- Helper functions to reduce code duplication
- Pre-compiled regex patterns
- Early returns for disabled rules
- 47% less code vs. initial implementation

### Features

- Dynamic configuration via `standards.checklist.json`
- Auto-fix support for 3 rules
- ESLint 9 Flat Config compatible
- Works with Next.js, Tailwind CSS, Catalyst UI

### Documentation

- Comprehensive README with all rules documented
- Code examples for each rule
- Installation and configuration instructions
- Standards checklist JSON schema
