# Testing Guide

No application source files were modified. All tests live in dedicated `tests/` folders and test config files.

## Backend (`snippet-platform-backend`)

```bash
cd snippet-platform-backend
npm install
npm test              # all tests (26)
npm run test:unit     # middleware unit tests
npm run test:integration  # API integration tests
```

Uses **Jest** + **Supertest** with in-memory SQLite.

## Frontend (`snippet-platform-frontend`)

```bash
cd snippet-platform-frontend
npm install
npm test              # all tests (14)
npm run test:unit     # component unit tests
npm run test:integration  # page integration tests
npm run test:watch    # watch mode
```

Uses **Vitest** + **React Testing Library**.

## Coverage

| Area | Tests |
|------|-------|
| Auth middleware & validation | Unit |
| Error middleware | Unit |
| Auth / Snippets / Comments / Fork APIs | Integration |
| CodeBlock, ProtectedRoute, SnippetCard | Unit |
| Explore, Login pages | Integration |
