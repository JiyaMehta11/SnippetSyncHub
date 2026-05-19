# Backend Tests

## Run all tests
```bash
npm test
```

## Run unit tests only
```bash
npm run test:unit
```

## Run integration tests only
```bash
npm run test:integration
```

Tests use an in-memory SQLite database (via Jest mock). No MySQL connection is required.

If integration tests fail with a sqlite3 native module error on Windows, run:
```bash
npm rebuild sqlite3
```
