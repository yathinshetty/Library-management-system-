# Library Management System — Automated Functional Testing Using Playwright

This project provides the **LibraFlow Library Management System** web application together with a modular **Playwright** automated functional testing suite.

## Project Structure

```text
├── playwright.config.js          # Playwright runner & HTML reporter configuration
├── tests/
│   ├── application.spec.js       # App startup, dashboard KPIs & initial navigation
│   ├── books.spec.js             # Add, search, edit, delete & duplicate Book ID tests
│   ├── issue-books.spec.js       # Issuing books, status updates & validation tests
│   ├── return-books.spec.js      # Returning books, search & non-issued guard tests
│   ├── students.spec.js          # Student CRUD, duplicate Student ID & search tests
│   ├── persistence.spec.js       # LocalStorage persistence across browser reloads
│   └── navigation.spec.js        # All 8 sidebar routes & active page verification
├── src/                          # React + Vite application source
└── package.json
```

## Prerequisites

- **Node.js** 18+ and **npm**

## Setup Instructions

1. Install project dependencies:

   ```bash
   npm install
   ```

2. Install the Playwright Chromium browser binary (first-time setup):

   ```bash
   npx playwright install chromium
   ```

## Running the Automated Tests

Playwright is configured (`webServer` in `playwright.config.js`) to automatically start the Vite dev server on `http://localhost:3000` (or reuse an already running server).

- **Run all tests (headless):**

  ```bash
  npm run test:e2e
  ```

- **Run tests in headed browser mode:**

  ```bash
  npm run test:e2e:headed
  ```

- **Open interactive Playwright UI mode:**

  ```bash
  npm run test:e2e:ui
  ```

- **Run a specific test module:**

  ```bash
  npx playwright test tests/books.spec.js
  ```

## Viewing the HTML Test Report

After running tests, Playwright generates an interactive HTML report in `playwright-report/` showing total tests, passed/failed counts, execution status, timings, and failure screenshots/traces.

Open the HTML report with:

```bash
npm run test:e2e:report
```
