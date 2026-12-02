---
name: react-frontend-best-practices
description: Apply practical best practices when building, reviewing, or refactoring React front ends, especially TypeScript applications with Vite or similar tooling. Focus on maintainability, accessibility, responsive behavior, performance, and verifiable quality. Do not use for backend-only work or generic JavaScript questions unrelated to a React UI.
metadata:
  short-description: Boas práticas para front ends React
---

# React frontend best practices

Use this skill when implementing or reviewing a React interface. Adapt the recommendations to the repository's existing architecture, dependencies, design system, and browser support. Do not introduce a new library, architectural layer, or abstraction unless it solves a concrete problem in the requested scope.

## Workflow

1. Inspect the project before editing: entry points, scripts, TypeScript configuration, routing, state/data boundaries, styling conventions, tests, and lint/build commands.
2. State the smallest coherent change that satisfies the request. Preserve existing public behavior and conventions unless the user asks for a migration.
3. Implement with clear component boundaries and explicit data flow. Keep reusable UI, feature logic, and infrastructure concerns separate without splitting trivial code into needless files.
4. Validate the changed behavior with the narrowest useful checks, then run the project's build, lint, typecheck, and relevant tests when available.

## Implementation standards

- Prefer semantic HTML and accessible native controls. Every interactive element must have an accessible name, visible focus, keyboard support, and an appropriate state; do not use clickable `div`s when a button or link is correct.
- Treat loading, empty, error, disabled, and success states as part of the UI contract. Avoid blank screens and avoid hiding actionable errors from users.
- Keep l predictable: derive values instead of duplicating state, keep effects for synchronization with external systems, and include complete effect dependencies. Avoid effects for ordinary calculations or event handling.
- Keep state close to its consumers. Lift it only when siblings genuinely need to share it, and use a reducer or a dedicated store only when transitions or cross-feature coordination justify it.
- Define TypeScript types at boundaries. Prefer discriminated unions for states, narrow unknown external data before use, and avoid `any`, unsafe casts, and duplicated API/UI models without a reason.
- Use stable, data-based keys for lists. Do not use array indexes when items can be inserted, removed, sorted, or reordered.
- Make responsive behavior intentional: use flexible layouts, sensible text wrapping, touch-friendly targets, and no horizontal overflow at common viewport sizes. Preserve functionality at narrow widths.
- Keep styling consistent with the existing system. Centralize repeated tokens and variants; avoid scattered magic numbers and one-off overrides that make visual behavior unpredictable.
- Optimize after identifying a real cost. Prefer correct component structure and selective memoization; virtualize or lazy-load only when the data or bundle size warrants it. Never trade away correctness for speculative performance.
- Protect user data and UI safety: do not inject unsanitized HTML, expose secrets in client code, or log sensitive values. Handle external input as untrusted.

## Review checklist

Before handing off a change, check:

- Does the behavior work for the primary path and all relevant UI states?
- Can keyboard and assistive-technology users understand and operate it?
- Does it remain usable on small and large viewports?
- Are types, effects, keys, and state ownership sound?
- Are network requests cancellable or protected against stale updates where needed?
- Did the change avoid unnecessary dependencies, duplicated logic, and unrelated churn?
- Do lint, typecheck/build, and focused tests pass, or is any remaining failure clearly reported?

When reviewing existing code, report concrete issues with file and line references, explain user or maintenance impact, and prioritize correctness, accessibility, security, and regressions over stylistic preferences.
