# Repository Copilot Instructions — OpenAPI Viewer & Editor

Purpose
- Provide repository-scoped guidance for Copilot coding agent and other repository-based AI features. These instructions are authoritative for routine coding, building, testing, and validation tasks — trust them first and search only if additional detail is needed.

High-level summary
- This repo implements an OpenAPI 3.x platform with two web apps: `viewer/` (read-only documentation viewer) and `editor/` (graphical OpenAPI authoring). Shared code lives in `ui/` (Mantine theme + components) and `core/` (parsers, AST canonicalization, utils). The canonical spec used here is `OpenAPI-v3.2.0.md` at repository root.
- Tech stack: TypeScript, React 18, Vite, Mantine UI, Node.js (LTS). Package manager: `pnpm` (recommended) or `npm`/`yarn` if not available.

Project layout (important paths)
- `OpenAPI-v3.2.0.md` — authoritative spec excerpt used for implementation and tests.
- `viewer/` — Viewer app (Vite + React).
- `editor/` — Editor app (Vite + React + Monaco).
- `ui/` — shared Mantine theme, components and tokens (dark theme with cyan accent). 
- `core/` — parsing, AST, $ref resolver, validation helpers.
- `.github/` — CI/workflows and these instructions.

Build & dev lifecycle (use these commands when implemented)
Note: these are the canonical commands the agent should run in the repository root. If a command fails, run the following steps in order: `pnpm install`, `pnpm -w build`, then retry.

- Bootstrap (install deps):
```bash
pnpm install
# or: npm install
```
- Start Viewer (dev):
```bash
pnpm --filter viewer dev
# or in single-package setups: (cd viewer && pnpm dev)
```
- Start Editor (dev):
```bash
pnpm --filter editor dev
```
- Build all packages:
```bash
pnpm -w build
```
- Run tests:
```bash
pnpm -w test
```
- Lint / format:
```bash
pnpm -w lint
pnpm -w format
```

CI and validation
- The repository uses GitHub Actions for CI. Before creating PRs, ensure: `pnpm -w lint`, `pnpm -w test`, and `pnpm -w build` pass locally. If tests fail on CI but pass locally, include CI logs in the PR.

Coding standards & expectations
- TypeScript: strict mode enabled. Add types for new modules and prefer small, well-tested functions. Use `eslint` and `prettier` config from repo root. Keep changes minimal and focused; do not refactor unrelated code in the same PR.
- UI: follow Mantine theming; default UI must support dark theme with cyan accent. Reuse components in `ui/` instead of creating duplicates.
- API surface & parsing: rely on `core/` utilities for parsing and $ref resolution; do not reimplement resolver logic without strong justification.

Testing & quality
- Unit tests: add for core parsing logic and new components. Use Vitest and React Testing Library. Cover edge cases for `$ref` resolution and `jsonSchemaDialect` handling.
- E2E: Playwright for critical user flows (load spec → render paths, open editor → edit and export).
- Accessibility: run `axe` checks for major components (schema explorer, editor panels).

When making changes
- Run `pnpm -w lint`, `pnpm -w test`, `pnpm -w build` locally before opening a PR. If adding UI work, include Storybook story and snapshot tests.
- Keep commits small and focused; use descriptive commit messages.
- Add/update documentation in `README.md` and, for significant changes, update `copilot-instructions.md` or `copilot-instructions` in `.github/` accordingly.

Agent guidance (how Copilot should behave in this repo)
- Trust these instructions: they are the primary source of repository context. Only search the repo when instructions are incomplete or contradictory with observed repository files.
- Prefer existing `core/` utilities and `ui/` components. If functionality is missing, add a small, well-tested implementation and include unit tests.
- When generating code, ensure TypeScript types and lints pass. Run local lint/tests in a dev container/VM if possible before creating PR.

Contact & references
- Official spec: https://spec.openapis.org/oas/
- Human docs: https://swagger.io/specification/
- Repository spec copy: `/OpenAPI-v3.2.0.md`

These instructions were created to help Copilot coding agent work effectively in this repository. If anything here becomes out-of-date, update this file and include a short note in PR description.
