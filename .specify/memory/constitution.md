<!--
Sync Impact Report:
Version: 1.0.0 (initial creation)
Modified principles: N/A (initial creation)
Added sections: Core Principles, Technology Stack, Code Style & Conventions, Governance
Removed sections: N/A
Templates requiring updates:
  ✅ .specify/templates/plan-template.md - Constitution Check section aligns with principles
  ✅ .specify/templates/spec-template.md - No changes needed
  ✅ .specify/templates/tasks-template.md - No changes needed
Follow-up TODOs: None
-->

# Insomnia Constitution

## Core Principles

### I. Clean and Readable Code (NON-NEGOTIABLE)

Code MUST be clean, easy-to-read, and maintainable. All code written MUST seamlessly merge with and read-like the existing codebase. This principle takes precedence over clever optimizations or premature abstractions.

**Rules:**

- Use descriptive, self-documenting names for variables, functions, and components
- Prefer explicit code over implicit patterns
- Keep functions and components focused on a single responsibility
- Follow existing naming conventions and file structure patterns found in the codebase
- Code should read like well-written prose

**Rationale:** Maintainability and readability are critical for long-term project health. Code is read far more often than it is written, and clean code reduces cognitive load for all developers.

### II. TypeScript First

TypeScript MUST be used for all new code. Type safety is mandatory, not optional.

**Rules:**

- All new files MUST use TypeScript (`.ts` or `.tsx` extensions)
- Use interfaces for type definitions (per existing codebase convention)
- Leverage TypeScript's type system to catch errors at compile time
- Avoid `any` types; use `unknown` when type is truly unknown
- Use consistent type imports: `import type { ... }` for type-only imports

**Rationale:** Type safety prevents runtime errors, improves IDE support, and serves as living documentation.

### III. React Component Standards

React components MUST follow established patterns and conventions from the existing codebase.

**Rules:**

- Use function components with arrow function syntax (per existing convention)
- Components MUST be in PascalCase
- Props interfaces MUST be defined using TypeScript interfaces
- Use React hooks appropriately; follow React best practices
- Components should be composable and reusable
- File names for components use kebab-case (e.g., `tooltip.tsx`, `request-pane.tsx`)

**Rationale:** Consistency with existing patterns ensures seamless integration and reduces onboarding time.

### IV. Styling with Tailwind and CSS Variables

Styling MUST use Tailwind CSS utility classes and CSS variables for theming. Separate CSS files are prohibited unless absolutely necessary.

**Rules:**

- Use Tailwind utility classes for all styling
- Use CSS variables for light/dark mode theming
- NO separate CSS files unless absolutely necessary (justify in code review if needed)
- Follow existing Tailwind patterns and class naming conventions
- Use `classnames` utility for conditional classes (as seen in existing codebase)

**Rationale:** Tailwind provides consistent styling patterns, CSS variables enable theme switching, and inline utilities reduce file fragmentation.

### V. File Structure and Naming Conventions

Code MUST follow the existing file structure and naming conventions found in the codebase.

**Rules:**

- Follow the monorepo structure with npm workspaces
- Component files: kebab-case (e.g., `tooltip.tsx`)
- Component exports: PascalCase (e.g., `export const Tooltip`)
- Utility files: kebab-case (e.g., `database.ts`)
- Tests: co-located with source files in `__tests__` directories
- Match existing directory patterns (e.g., `src/ui/components/`, `src/models/`, `src/common/`)

**Rationale:** Consistent structure and naming reduce cognitive overhead and make the codebase navigable.

### VI. Technology Stack Adherence

ONLY the specified technology stack MUST be used. No deviations without explicit justification.

**Rules:**

- **Frontend Framework**: React with React Router
- **Language**: TypeScript
- **Desktop Framework**: Electron
- **API Protocol**: GraphQL
- **Styling**: Tailwind CSS
- **Testing**: Vitest (unit), Playwright (E2E)
- **Build Tools**: esbuild, webpack
- No additional frameworks or libraries without explicit approval

**Rationale:** Limiting the technology stack reduces complexity, maintenance burden, and learning curve.

## Code Style & Conventions

### Formatting and Linting

- Code MUST pass ESLint checks (existing rules in `eslint.config.mjs`)
- Use Prettier for code formatting (existing configuration)
- Follow existing spacing, indentation, and bracket conventions
- No trailing whitespace
- Single blank line between sections

### Import Organization

- Use `simple-import-sort` plugin conventions (as configured)
- Group imports: external packages, then internal modules
- Use type-only imports when appropriate: `import type { ... }`

### Testing Philosophy

- Tests are OPTIONAL unless explicitly requested in feature specifications
- When tests are written, they MUST be co-located with source files
- Unit tests: Vitest in `__tests__` directories
- E2E tests: Playwright in `packages/insomnia-smoke-test`
- Test files follow naming: `*.test.ts` or `*.test.tsx`

## Governance

### Amendment Procedure

This constitution supersedes all other coding practices and style guides. Amendments require:

1. Documentation of the proposed change and rationale
1. Review and approval process
1. Update to this document with version increment
1. Propagation to dependent templates and documentation

### Versioning Policy

Constitution versions follow semantic versioning (MAJOR.MINOR.PATCH):

- **MAJOR**: Backward incompatible governance/principle removals or redefinitions
- **MINOR**: New principle/section added or materially expanded guidance
- **PATCH**: Clarifications, wording, typo fixes, non-semantic refinements

### Compliance Review

- All PRs and code reviews MUST verify compliance with this constitution
- Complexity or deviations from principles MUST be justified
- Constitution violations block PR approval until addressed or justified

### Development Guidance

For runtime development guidance, refer to:

- `DEVELOPMENT.md` for architecture overview
- `README.md` for setup and contribution guidelines
- `CONTRIBUTING.md` for contribution process

**Version**: 1.0.0 | **Ratified**: 2025-01-27 | **Last Amended**: 2025-01-27
