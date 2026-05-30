# TDD Rules — Smart Property Management System

## Iron Law

```
NO PRODUCTION CODE WITHOUT A FAILING TEST FIRST
```

Every line of production code must be preceded by a test that:
1. Fails for the expected reason (feature missing, not syntax error)
2. Defines the behavior before implementation
3. Documents the contract of the code

## Red-Green-Refactor

| Phase | Action | Verification |
|-------|--------|-------------|
| **RED** | Write one failing test | `npx vitest run <test-file>` — must fail |
| **GREEN** | Write minimal code to pass | `npx vitest run <test-file>` — must pass |
| **REFACTOR** | Clean up, keep green | `npx vitest run` — all green |

## Test Structure

```
src/__tests__/
├── lib/           # Unit tests: utils, constants, types
├── data/          # Data layer tests (Node environment)
├── components/    # Component tests (jsdom)
└── modules/       # Page/feature tests by module
    ├── auth/      # Login page
    ├── submitter/ # Resident portal
    ├── dispatcher/# Dispatch center
    ├── completer/ # Technician portal
    ├── dashboard/ # Dashboard (not yet implemented)
    ├── finance/   # Finance center (not yet implemented)
    └── asset-management/ # Asset management (not yet implemented)
```

## Test Naming

```
describe("<module>")
  describe("<function or component>")
    it("<behavior description>")
```

## Good Tests

- One behavior per test
- Clear name that describes the behavior
- Use real code (mock only external APIs/Next.js internals)
- Edge cases covered:
  - Empty input
  - Error states
  - Boundary conditions
  - Null/undefined inputs

## Commands

```bash
npm test              # Run all tests once
npm run test:watch    # Watch mode for TDD cycle
```

## Per-Module Rules

1. **lib/** — Pure functions. No JSX, no DOM. Fastest tests.
2. **data/** — Node environment. Tests read/write real JSON files (backup restored).
3. **components/** — jsdom environment. Test rendered output, not implementation.
4. **modules/** — jsdom environment. Mock router/API, test user flows.

## Prohibited

- Writing production code before a failing test
- Modifying tests to make them pass (fix the code, not the test)
- Skipping tests with `.skip` without documented reason
- Leaving tests that pass for the wrong reason
