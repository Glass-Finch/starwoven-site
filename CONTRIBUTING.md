# Contributing to Starwoven

You want to help wire five rival AI companies into one honest answer. Welcome. It is a strange and good thing to work on.

## The short version

1. Fork, branch off `main`, keep the change small and focused.
2. Match the house style: [CODE-STYLE.md](CODE-STYLE.md) for code, [STYLE-GUIDE.md](STYLE-GUIDE.md) for words, [BRAND-KIT.md](BRAND-KIT.md) for anything with a colour.
3. Run the checks: `npm run lint && npx tsc --noEmit && npm test && npm run build`. Do not run a full paid reading to test a layout tweak.
4. Open a pull request that says what changed and why. Wait for a human.

## Watch the money

A full reading costs real API spend across five providers. The fastest way to annoy everyone is to burn the budget testing CSS. Coordinate logic is pure functions, test it with `npm test`. UI is the dev server. Prompts use the single-provider integration script. Save full end-to-end runs for when you actually need one.

## What is especially welcome

- **Resilience.** Model IDs retire without warning, and one did in 2026 and quietly removed an oracle. Health checks, graceful fallback and clear failure handling are open and valuable work.
- **Better evaluation.** The review layer scores coherence across five providers. A sharper rubric makes every reading more honest.
- **Research.** Where several independent systems land on the same image for the same question is real and under-studied. If you can measure it, that is a contribution the whole premise rests on.

## The copy is not yours to write

All user-facing words come from **Gemini**, not from the person editing the code. If a change needs new copy, follow the workflow in `CLAUDE.md`: give Gemini the context and the direction, do not inject your own phrasing, and apply what comes back, fixing only mechanical issues. The app's voice is strict and consistent for a reason. See [STYLE-GUIDE.md](STYLE-GUIDE.md).

## Respect the premise

People come here grieving, or at a hard decision, or asking about love. The engineering is fair game for jokes. The people are not, and neither is the thing they came to do. Keep the reverence where it belongs.

## Licence

**MIT.** Your contribution ships under MIT. By opening a pull request you confirm the code is yours to give.
