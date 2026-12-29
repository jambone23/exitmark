# Exitmark

Open-source checks, and a verified mark, for subscriptions that are easy to leave.

**Live at [exitmark.io](https://exitmark.io).** Paste the page where customers sign up to a subscription and Exitmark reads it the way a customer would, then shows which of the facts UK law requires are on it and whether the site explains how to leave.

## Why

From 1 January 2027, subscription contracts made with UK consumers have to state a set list of facts before the customer commits, and have to be as easy to end online as they were to start. Most businesses don't know where they stand, and customers have no quick way to tell which subscriptions will let them go.

## What it does

1. **Free scan** (live). One address in, a plain-English reading out. No account. See [METHOD.md](METHOD.md) for exactly what is read and which paragraph of guidance each check comes from.
2. **Shareable result page** (live). Every result has its own address and date.
3. **Verified test and the mark** (next). A real test subscription, bought and ended, with the evidence kept. A business that passes can show the mark, and is re-tested monthly.

## Principles

- The method is public, in [METHOD.md](METHOD.md).
- No mark without a real, dated test.
- Nobody can pay for a better result.
- The free scan stays free.
- A result is not legal advice.

## How a scan is built

| Part | File |
| --- | --- |
| Fetches a page safely (public addresses only, size and time limits) | `lib/safe-fetch.ts` |
| Takes the readable text and links out of the HTML | `lib/extract.ts` |
| The list of checks and the guidance each comes from | `lib/checks.ts` |
| Asks a language model to read the pages and quote what it finds | `lib/judge.ts` |
| Follows the links, confirms every quote is really on the page, builds the result | `lib/scan.ts` |

## Development

```bash
npm install
npm run dev
```

The reading step calls a model through [Vercel AI Gateway](https://vercel.com/docs/ai-gateway). On Vercel it authenticates by itself. Locally, set `AI_GATEWAY_API_KEY` in `.env.local`. `EXITMARK_MODEL` overrides the model.

Stack: Next.js, TypeScript, Tailwind CSS, hosted on Vercel.

## Licence

Copyright © 2026 Insufficient Data Limited. Released under [AGPL-3.0](LICENSE). The Overpass typeface is used under the SIL Open Font License.

Exitmark is run by Insufficient Data Limited, a company registered in England and Wales, number 17601488.
