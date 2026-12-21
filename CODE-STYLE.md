# Code Style: how the code is allowed to look

The Glass Finch house conventions are canonical in the [King Maki Lisk hub](https://github.com/makijurowski/KingMakiLisk/blob/main/CODE-STYLE.md). Starwoven keeps all of them and adds a few that this app cares about hard. The project's own `CLAUDE.md` has the full detail and wins where it is more specific.

## Single source of truth

This one earns its own section because the app talks to six model providers whose IDs change.

- **AI model IDs** live in `src/lib/types.ts` (the `AIModel` type).
- **Oracle info** (names, archetypes, colours) lives in `src/lib/ai.ts` (`ORACLE_INFO`).
- **Message types** live in `src/lib/message-types.ts`.
- **Prompts** live in `src/lib/prompts.ts`.

Never hardcode a model ID, an oracle name, or a message-type string inline. Import it. When a provider retires a model, you change one file and let TypeScript find the rest.

## Cost discipline

A full reading costs roughly a quarter in real API calls. Do not burn money to test a CSS change.

- Coordinate logic is pure functions. Verify with `npm test`, never a full reading.
- UI work uses the dev server. No API calls until the channeling step.
- Prompt changes use the integration script against one provider, not the whole field.
- Run full end-to-end readings only for genuine end-to-end testing. Run the suite **once when the task is done**, not after every edit.

## The house rules

- **No tech debt.** Build the whole feature now. No `TODO` graveyards, no "v2."
- **No dead code**, no bloat, no premature abstraction.
- `camelCase` / `PascalCase` / `SCREAMING_SNAKE_CASE`. No `any`, use `unknown`. Early returns. Booleans read as questions.
- Comments explain _why_. No comment that just restates the next line.
- No `console.log` in production code. `console.warn` / `console.error` for genuine issues only.
- Validate anything parsed from an external source (model JSON, user input) at the boundary.

## Tests

- Unit tests (vitest) cover pure functions and edge cases. A static-only test that checks a constant exists is not a test.
- No mocks where the real code is available and free to run.
- Specific assertions. Edge cases: empty input, boundaries, bad data.
- The integration script hits real providers and costs money; run it deliberately, before releases.

## The look

Follows [BRAND-KIT.md](BRAND-KIT.md): the cosmic palette with gold reserved for primary actions, Cormorant Garamond and DM Sans via the stylesheet link, slow ambient motion, no emojis, no exclamation points. Mobile first, reduced motion respected, fewer stars on small screens.

## Git

- **Never commit without being asked.** Branch, PR, run `lint && tsc && test && build`, a human merges.
- Pre-commit hooks run lint-staged and a type check. Do not fight them.
