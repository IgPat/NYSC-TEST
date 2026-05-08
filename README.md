# NYSC Project – Playwright TypeScript Automation Framework

This repository contains the automation framework used for the **NYSC Project**, built on [Playwright](https://playwright.dev) with TypeScript. The layout is intended for maintainable, extensible end-to-end tests that can be repurposed across similar web applications.

## 📁 Project Structure

```
├── src
│   ├── fixtures       # Custom Playwright fixtures/extensions
│   ├── pages          # Page object models
│   └── utils          # Helper utilities
├── tests              # Test specifications (Playwright test files)
├── playwright.config.ts # Configuration for Playwright test runner
├── tsconfig.json      # TypeScript compiler options
├── package.json       # NPM scripts and dependencies
├── .eslintrc.json     # Linting configuration
└── README.md          # This documentation
```

## 🚀 Getting Started

1. **Install dependencies**
   ```bash
   npm install
   npx playwright install  # install browser binaries
   ```

2. **Create environment file**
   - Copy `.env.example` to `.env` and adjust values such as `BASE_URL`, `EMAIL`, and `PASSWORD`.
     Make sure to use a valid email address; the login form validates the value
     before enabling the submit button.
   - `.env` is ignored by git so you can store secrets without committing them.



2. **Run tests**
   ```bash
   npm run test            # headless mode
   npm run test:headed     # see the browser UI
   ```

3. **Lint & format**
   ```bash
   npm run lint
   npm run format
   ```

## ✨ Writing Tests

> ⚙️ **Configuration via environment variables**
>
> - The base URL for `page.goto()` calls is read from `process.env.BASE_URL`.
>   Set it in your `.env` file (e.g. `https://dev-frontend.nysc.sovalabsltd.com`).
> - Credentials (`EMAIL`, `PASSWORD`) are stored in the `.env` file and pulled
>   into tests via `src/utils/env.ts`. Use a valid email since the UI validates
>   input before enabling the submit button.
> - A convenience fixture `loginWithEnv` in `src/fixtures/authFixture.ts` logs in
>   using those environment credentials.
> - Environment variables are loaded automatically by `dotenv` in
>   `playwright.config.ts`.



- **Page objects** live in `src/pages` and encapsulate selectors and actions for a page.
- **Fixtures** are extended in `src/fixtures` to add reusable helpers (e.g. `loginAs`).
- Tests reside in the `tests` directory and should import from fixtures or page objects.

Example extract from `tests/demo.spec.ts`:
```ts
import { test, expect } from '../src/fixtures/authFixture';
import { LoginPage } from '../src/pages/LoginPage';

// smoke test demonstrating page object usage and fixtures
``` 

## 🛠 Customizing

- Add new fixtures by extending `test` from `@playwright/test`.
- Create new page classes under `src/pages` and instantiate them in tests.
- Use utilities from `src/utils` for shared helper functions.

## ✅ Recommendations

- Keep selectors centralized in page objects for easier maintenance.
- Use environment variables for configuration (base URL, credentials).
- Integrate with CI by invoking `npm run test` in the pipeline.

## 📄 Comments

The codebase is commented to explain the purpose of classes, methods, and configuration options so new contributors can quickly understand the framework logic.

---

## 📦 Reusing the Template

While tailored to the NYSC Project, this framework remains generic enough to act as a **template for other projects**. To adapt it elsewhere:

1. Clone or copy the repository to a new location.
2. Modify `package.json` (`name`, `description`, etc.) and update author/license information.
3. Configure `playwright.config.ts` with the target application's base URL, timeouts, and any additional test settings.
4. Add or modify fixtures in `src/fixtures` (e.g. authentication helpers) and page objects under `src/pages` for the new application.
5. Replace `tests/demo.spec.ts` with your own test suites and adjust import paths as needed.
6. Install dependencies and browsers:
   ```bash
   npm install
   npx playwright install
   ```

Keeping this repository as a standalone template allows you to version core utilities separately and reuse them across multiple test suites.

> 📝 _Note:_ Extend this README further with application-specific instructions such as environment variable requirements or CI pipeline steps when you switch to a new project.