# Testing

Test suites are added with their owning applications.

Expected suites:

- API: Laravel Pint, PHPStan, PHPUnit or Pest.
- Web: TypeScript check, ESLint, Vitest, production build, Playwright when appropriate.
- Render worker: TypeScript check, ESLint, Vitest, and a small FFmpeg integration render test.

Root commands will call application-specific targets once the apps exist.

Web commands:

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run test:e2e
```

The Playwright smoke test verifies the login route. Full render-flow E2E should be enabled once the Laravel API and deterministic render fixtures are available in CI. Until then, render workflow coverage is split between frontend unit/component tests and render-worker integration tests.

Current web component/unit coverage includes environment parsing, API error parsing, retry policy, media validation, editor settings schemas, render helpers, login form, template card, and media uploader invalid-file states.
