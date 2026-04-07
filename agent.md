# Project Agent Guide

## Project Context

This is a full-stack project.
All project communication, code, comments, documentation, commit messages, and user-facing copy should be written in English unless a task explicitly requires another language.

## Default Workflow

Every task should follow this sequence:

1. Plan
2. Design
3. Code
4. Test
5. Integration Test
6. Review

Do not skip steps unless the task is trivial and the reason is stated clearly in the task notes or pull request description.

## Step Definitions

### 1. Plan

- Clarify the goal, scope, constraints, and expected output.
- Identify affected areas across frontend, backend, database, API, and infrastructure when relevant.
- Break the work into small, reviewable changes.
- Call out assumptions before implementation.

### 2. Design

- Define the technical approach before editing code.
- Confirm interfaces, data flow, validation rules, error handling, and edge cases.
- Keep design decisions consistent with the existing architecture.
- Prefer simple, maintainable solutions over clever ones.

### 3. Code

- Implement the approved design in small, focused changes.
- Keep business logic, UI, and data-access concerns clearly separated.
- Avoid unrelated refactors in the same change unless they are required for correctness.
- Write self-explanatory code and add brief comments only where the intent would otherwise be unclear.

### 4. Test

- Add or update unit tests for the changed behavior.
- Cover happy paths, edge cases, and expected failures.
- Ensure new logic is testable and deterministic where possible.

### 5. Integration Test

- Verify the feature works across boundaries such as frontend-backend, API-database, auth, queues, or third-party services.
- Test realistic end-to-end flows, not only isolated functions.
- Validate contract compatibility for requests, responses, and persisted data.

### 6. Review

- Review for correctness, readability, consistency, performance, and security.
- Check whether naming, structure, and behavior match project conventions.
- Confirm tests are meaningful and the change is safe to merge.
- Record follow-up items separately instead of leaving hidden debt in the implementation.

## Code Style Standard

This project uses the following default style unless a language-specific tool already enforces something stricter:

- Formatting: Prettier-style formatting with automated enforcement.
- Linting: ESLint-style static analysis for JavaScript and TypeScript code.
- Indentation: 2 spaces.
- Line length: 100 characters soft limit.
- Strings: single quotes in JavaScript and TypeScript unless the framework or tool requires otherwise.
- Semicolons: always use semicolons in JavaScript and TypeScript.
- Trailing commas: use trailing commas where supported.
- Naming:
  - `PascalCase` for React components, classes, and types.
  - `camelCase` for variables, functions, and object properties.
  - `UPPER_SNAKE_CASE` for constants that are truly global or immutable configuration values.
  - `kebab-case` for file names unless the framework has a stronger convention.
- Imports:
  - Group standard library, third-party, internal modules, then relative imports.
  - Keep imports sorted consistently.
- Functions:
  - Prefer small, focused functions with clear inputs and outputs.
  - Avoid hidden side effects.
- Comments:
  - Write comments in English.
  - Explain why, not what, unless the code is genuinely hard to read without context.

## Full-Stack Consistency Rules

- Keep API contracts explicit and versionable.
- Reuse shared types or schemas across frontend and backend where practical.
- Validate input at system boundaries.
- Return structured, predictable error responses.
- Keep domain rules in one authoritative place instead of duplicating logic across layers.
- Prefer configuration over hard-coded environment differences.

## Quality Bar

Before a change is considered complete, it should meet all of the following:

- The plan and design are clear.
- The code follows the shared style guide.
- Relevant tests pass.
- Integration behavior has been checked.
- The final review does not leave known correctness issues unresolved.

## Decision Rule

When there is a tradeoff between speed and maintainability, choose the option that keeps the codebase easier to understand, test, and extend.
