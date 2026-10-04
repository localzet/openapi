# Copilot Instructions — OpenAPI Viewer & Editor Project

This file is a persistent reference for the Copilot agent (me). It contains the project decisions, links to authoritative spec artifacts, the project's short plan, and next actions so I don't lose context while implementing the Viewer and Editor.

## Key references
- Workspace OpenAPI source: `d:/DevDrive/localzet/openapi/OpenAPI-v3.2.0.md`
- Official spec site: https://spec.openapis.org/oas/
- Swagger human docs: https://swagger.io/specification/

## Project summary
- Two apps: Viewer (read-only, UX-first) and Editor (graphical authoring, full OpenAPI 3.2.0 support).
- Tech: React + Vite + TypeScript, Mantine UI (dark theme, cyan accent), monorepo with shared `ui/` and `core/` packages.
- Parsers/validators: use official OAI sources, `swagger-parser`/`@readme/oas-tooling`, and `ajv` for schema validation with dialect support.

## UX principles (short)
- Clarity first, progressive disclosure, keyboard-driven workflows, clear validation/errors, autosave + undo, templates and quick actions.

## Project plan (short)
1. Scaffold monorepo: `viewer/`, `editor/`, `ui/`, `core/` (Vite + TypeScript).  
2. Implement Viewer MVP: file loader, parser, basic rendering of Info/Paths/Schemas, dark theme.  
3. Viewer polish: search, schema explorer, performance, accessibility.  
4. Implement Editor MVP: live YAML/JSON editor (Monaco) + basic graphical path editor with bi-directional sync.  
5. Editor polish: component forms, validation, undo/redo, import/export.  
6. CI, tests, Storybook, deploy previews.

## Developer notes & behaviors for Copilot
- Always refer to the spec in `OpenAPI-v3.2.0.md` for normative answers about 3.2 features.  
- For parsing/validator behavior, prefer explicit `jsonSchemaDialect` handling and robust `$ref` resolution.  
- When scaffolding, create minimal runnable prototypes with README and test commands.  

## Next actions (I'll execute now)
1. Scaffold monorepo and initial Vite apps (`viewer` + `editor`).  
2. Create `ui/` theme package with Mantine dark/cyan tokens.  
3. Implement Viewer prototype that can load `OpenAPI-v3.2.0.md` and render a basic path list.  

Estimated first-testable milestone: Viewer prototype (local) within ~7 days from starting scaffold (scaffold + basic loader). I'll update the TODO list and report progress at each milestone.

---
Saved by: Copilot (assistant) — kept up-to-date during implementation.
