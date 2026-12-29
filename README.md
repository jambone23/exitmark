# Exitmark

Open-source checks and a verified mark for subscriptions that are easy to leave.

**Status: pre-launch. Nothing here is live yet.**

## Why

From 1 January 2027, UK law expects subscription businesses to show people the key terms before they sign up, remind them before renewals, and let them leave online without a fight.

Almost every subscription page says "cancel anytime". Almost none of those claims are checked by anyone. Exitmark tests the claim and publishes what it found.

## What it does (v1 plan)

1. **Free scan.** Paste a subscription sign-up URL and get a plain-English result against the published method.
2. **Public result page.** One page per site, dated, showing what was tested and what was found.
3. **The mark.** A badge a site can display once it passes a full test, re-tested monthly.

## Principles

- **The method is public.** It lives in [METHOD.md](./METHOD.md). Anyone can see how a result was reached, challenge it, or run the checks themselves.
- **No badge without a real, dated test behind it.**
- **No pay-to-pass.** Payment buys monitoring and the right to display a current result. It never buys a better result.
- **The free scan stays free.**
- **A result is not legal advice.** It describes what was tested on a given date. It is not a certificate of legal compliance.

## Stack

Next.js, TypeScript and Tailwind, hosted on Vercel.

## Development

```bash
npm install
npm run dev
```

## Licence

[AGPL-3.0](./LICENSE).
