# Calorie Planner — Claude Context

## Project Overview

Weekly calorie planner SPA. User enters a weekly calorie average, and the app distributes it across 7 days. Individual days can be manually edited; up to 5 days can be locked, with the remaining flex days auto-rebalancing to maintain the weekly target.

**Live site:** https://calorie-planner.ixaera.com  
**Deployment:** Netlify via folder drag-and-drop (no CI/CD pipeline). Build locally, then drag `dist/calorie-planner/browser/` into Netlify's UI.

## Tech Stack

| Layer | Tool |
|---|---|
| Framework | Angular 20.1 (standalone components, no NgModules) |
| Language | TypeScript 5.8 (strict mode) |
| Styling | Tailwind CSS 4.2 (utility-first, no component CSS) |
| Reactivity | Angular Signals (`signal()`, `computed()`) |
| Build | Angular CLI + Vite (`@angular/build:application`) |
| Testing | Jasmine + Karma + Chrome |

## Commands

```bash
npm start        # dev server at http://localhost:4200
npm run build    # production build → dist/calorie-planner/
npm run watch    # build with watch mode
npm test         # Karma/Jasmine test runner
```

## Deployment

1. `npm run build`
2. Drag `dist/calorie-planner/browser/` into [Netlify drop](https://app.netlify.com/drop)
3. No config files needed — it's a static SPA

## Project Structure

```
src/
  app/
    app.ts          # Root component — all business logic (signals, generate, lock, rebalance)
    app.html        # Template — responsive table UI, lock toggles, tooltips
    app.css         # Empty (all styling via Tailwind utilities in template)
    app.config.ts   # Minimal Angular app config
    app.spec.ts     # Unit tests
  main.ts           # Bootstrap entry point
  index.html        # HTML host shell
  styles.css        # Global Tailwind import only
public/
  favicon.ico
dist/               # Build output (not committed)
```

## Conventions

- **Standalone components only** — no NgModules anywhere
- **Angular Signals** for all reactive state — no RxJS Subjects or Observables for UI state
- **New control flow syntax** — `@if`, `@for`, `@else` (Angular v17+), not `*ngIf`/`*ngFor`
- **Tailwind utilities only** — no custom CSS classes; no component-scoped styles
- **Strict TypeScript** — no implicit any, no implicit returns, no fallthrough cases
- **`[(ngModel)]`** for form input two-way binding
- **2-space indentation**, single quotes for TypeScript (enforced via `.editorconfig`)
- All business logic lives in `app.ts`; keep template logic minimal

## Key Application Logic

- `generate()` — validates input, distributes weekly calories equally across unlocked days
- `toggleLock(day)` — locks/unlocks a day; max 5 locked at once (tooltip shown if exceeded)
- `updateDay(day, value)` — manual edit of a day's calories; triggers rebalance of unlocked days
- Rebalancing distributes the remaining calorie budget evenly across flex (unlocked) days
- State (`weeklyAverage`, `dailyCalories`, `lockedDays`) auto-persists to `sessionStorage` via an `effect()` in the constructor, and restores on load — survives tab close/reopen within the same browser session, not a full browser restart
- `reset()` — clears `sessionStorage` and returns all signals to their pristine first-load state (wired to the Reset button)

## Angular Version Notes

This project uses **Angular 20.1** — use the latest APIs:
- Standalone components with `imports: []` array (not `declarations`)
- `inject()` function over constructor injection where practical
- Signals over `@Input`/`@Output` decorator pairs for internal state
- `input()` / `output()` signal-based decorators for component boundaries if needed
