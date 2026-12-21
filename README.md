<!-- Hero -->
<p align="center">
  <img src="public/sunweaver-400.webp" alt="Sunweaver, the oracle that weaves the five answers into one" width="240">
</p>

<h1 align="center">Starwoven</h1>

<p align="center">
  <em>The architecture of intent.</em><br>
  <strong>Ask one question. Hear five answers. Watch them become one.</strong>
</p>

<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-14-000?style=flat-square">
  <img alt="Five oracles" src="https://img.shields.io/badge/oracles-5_plus_1-c8a84e?style=flat-square">
  <img alt="Servers that see your reading" src="https://img.shields.io/badge/who_keeps_your_reading-only_you-b8b4c8?style=flat-square">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-ddc06a?style=flat-square">
</p>

---

You bring a question you actually care about: someone you lost, someone you love, a decision, your purpose. Starwoven sends it to five separate oracles at once, each built by a different company, none of them able to see the others. A sixth reads all five and writes a single message back to you. Then it shows you everything: every source reading, and the coordinates that shaped them. Nothing about how the answer was made is hidden.

It began as an experiment built on the CIA's declassified Gateway Process report, asking a simple question with a lot of plumbing behind it: what happens when several independent minds are pointed at the same intention at the same time, and you watch where they converge. The engineering is the fun part. The convergence is the point.

## The premise

Sometimes the most useful response is not a single answer. It is the pattern that emerges when one thing is seen from several angles at once.

Starwoven does not explain itself at you. It presents an experience and lets you decide what it means. For some people it is a tool for reflection. For others it is something stranger. The interface stays out of the way either way. The conceptual basis is remote viewing: several independent observers access the same target from different vantage points, and convergence across their impressions is treated as signal. The research is at `/research`, with the full declassified document inline.

**Audience:** the spiritually curious, the practiced seeker, and the skeptic who is intrigued despite themselves.

## The journey

1. **Choose your channel.** Six archetypes: The Beloved, The Ancestor, The Sage, The Cosmos, The Crossroads, The Calling.
2. **Answer the coordinates.** Four rapid questions anchor the reading to this exact moment. They ask what resonates, not what is factually true.
3. **Set your intention.** One open-ended question, 250 characters. Less detail invites more discovery.
4. **Watch the oracles.** Five models receive your query in parallel and the field fills as they answer.
5. **Receive the message.** One woven response, with every raw thread one tap away if you want to see the seams.

## Who this is for

- **Someone grieving.** They have a thing they never got to say to a person who died, and they want a quiet place to say it and sit with an answer.
- **Someone at a decision.** They want their own question reflected back from several directions before they choose.
- **Someone asking about love.** They want to slow down and look at a connection instead of refreshing their phone.
- **Someone curious how these systems differ.** They want to see what five separate oracles say to the same question, and exactly where they agree.

Full stories per message type are in [docs/USER-STORIES.md](docs/USER-STORIES.md).

## Why contribute

- **Prompt and evaluation people.** The review layer scores coherence across five providers. Better rubrics and better failure handling make every reading more honest.
- **Engineers.** Provider model IDs retire without warning. One did in 2026 and silently removed an oracle. Health checks and graceful replacement are open work.
- **Writers and designers.** The voice rules are strict on purpose. Help keep it calm, plain and free of cliche. See [STYLE-GUIDE.md](STYLE-GUIDE.md).
- **Researchers.** Where five independent systems land on the same image for the same question is a real and under-studied thing.

## The larger idea

People have always asked questions of something outside themselves, with cards, with coins, with prayer. Starwoven does that openly, with several systems at once, and shows every source reading beside the combined one, so you can see how the answer was built. It treats a reading as a prompt for your own reflection and says so plainly. The pattern underneath, many independent voices and one visible synthesis with nothing hidden, reaches well past this one app.

## The oracles

Five models channel, a sixth weaves. Model IDs live in `src/lib/ai.ts` and `src/lib/types.ts`, as a single source of truth, because they change.

| Oracle        | Provider         | Archetype             |
| ------------- | ---------------- | --------------------- |
| **Iris**      | OpenAI           | The Oracle            |
| **Luna**      | Anthropic        | The Muse              |
| **Echo**      | Google           | The Mirror            |
| **Shade**     | DeepSeek         | The Deep              |
| **Nova**      | xAI              | The Wild              |
| **Sunweaver** | Anthropic (Opus) | The Weaver, synthesis |

The synthesis layer does not summarise. It holds all five responses at once and notices where they converge, diverge, or rhyme. The output is emergent, not averaged.

## The family

Starwoven is the Cerebral Magic wing of a small studio. The whole thing has a front door.

| Project                                                             | What it does                                                   | Why it belongs here                                                           |
| ------------------------------------------------------------------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| **[King Maki Lisk](https://github.com/makijurowski/KingMakiLisk)**  | The hub. One page linking to everything.                       | The front door. Starwoven is the room for the soul.                           |
| **[Deception Pass](https://github.com/Glass-Finch/DeceptionPass)**  | A local-first vault and rights cards for people in danger.     | Proof the same studio builds for the lock screen as readily as for the stars. |
| **[image-password](https://github.com/Glass-Finch/image-password)** | A gate you pass by recognising pictures only the invited know. | The same instinct: let the right person in, keep the plumbing honest.         |

## Tech stack

| Layer      | Technology                |
| ---------- | ------------------------- |
| Framework  | Next.js 14 (App Router)   |
| Language   | TypeScript                |
| Styling    | Tailwind CSS              |
| State      | Zustand                   |
| Database   | Supabase (Postgres + RLS) |
| Deployment | Vercel (Node 22.x)        |

Fonts (Cormorant Garamond and DM Sans) load from a stylesheet link, not `next/font`, so a build never waits on a font server. The look is documented in [BRAND-KIT.md](BRAND-KIT.md).

## Getting started

```bash
git clone https://github.com/Glass-Finch/starwoven-site.git
cd starwoven-site
npm install
cp .env.example .env.local      # add your keys
npx supabase db push            # run migrations
npm run dev
```

**Prerequisites:** Node 22, npm, a Supabase project, and API keys for all five providers. A full reading costs real money (roughly a quarter per run), so use the unit tests and the integration script for most work and save the full end-to-end runs for when you actually need them.

### Environment variables

```bash
# AI providers
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
GOOGLE_API_KEY=
DEEPSEEK_API_KEY=
XAI_API_KEY=

# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Rate limiting (Upstash Redis via Vercel Marketplace)
KV_REST_API_URL=
KV_REST_API_TOKEN=
```

## Project structure (the short version)

```
src/
├── app/            layout, page (the whole single-page journey), about, research, api/channel
├── components/     Starfield, the selectors and inputs, ChannelingLoader, WovenMessage, ThreadsAccordion
├── lib/            ai, prompts, qa, questions, message-types, moderation, cost, coordinate-data, types
└── store.ts        Zustand journey state
public/             the sunweaver orb, the Gateway Process PDF
supabase/           migrations (readings, RLS, cost tracking, coordinate mappings)
```

The full tree, the API contract, cost tracking and the coherence rubric are documented in `CLAUDE.md` and `docs/`.

## The tone

Elegant, minimal, cosmic. It takes itself seriously while knowing it is doing something strange. No winking irony, no earnest New Age sincerity either. Co-Star's restraint, Underglow's premium feel, a hint of Borges. The product's own voice rules are strict and are written down in [STYLE-GUIDE.md](STYLE-GUIDE.md) alongside the house rules. The short version: the app stays calm and plain, and all user-facing copy is written by Gemini, not by whoever is editing the code.

## Licence

**MIT.**

## Who makes this

**Maki Lisk** (King Maki Lisk) is a software and data engineer who came up through Apprenti at Microsoft and went on to Northwestern Mutual. She is also an author, an artist, a mother of eight, and a write-in candidate for president. She designs and directs everything in this repository.

**Glass Finch Development Studios** is her open-source studio. It builds privacy and safety tools for people who need them and gives them away under the MIT licence.

**Cerebral Magic** is the company she founded in 2026. It is the home of her healing, coaching and creative work: [CerebralMagic.co](https://cerebralmagic.co).

Everything she makes is in one place at [king-maki-lisk.vercel.app](https://king-maki-lisk.vercel.app).
