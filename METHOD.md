# How a scan works

**Method version 0.2, draft.** The checks below have been taken from the government's guidance, paragraph by paragraph, but the method has not yet been reviewed by a lawyer. Treat a result as a careful reading of a page, not as a legal opinion.

## What the rules are

From 1 January 2027, new rules apply to subscription contracts made with consumers in the UK. They come from:

- the Digital Markets, Competition and Consumers Act 2024, Part 4, Chapter 2;
- the Consumer Subscription Contracts (Cancellation and Information) Regulations 2026;
- the government's [guidance on the subscription contract rules](https://assets.publishing.service.gov.uk/media/6b198c6032c9f5eec411ecb6/subscription-contracts-rules-guidance.pdf). Section and annex numbers on this page and on every result refer to that guidance.

The rules cover contracts entered into on or after that date. Some kinds of contract are left out, among them utilities, financial products, telecoms, gambling and package travel (guidance section 3). A scan does not work out whether a business is excluded.

## Who the rules cover

The rules are about contracts with consumers, and the key facts are owed at the point a customer commits. A scan judges two things from the page alone: whether it is selling to consumers or to businesses, and whether a customer can actually start the subscription there or is sent to book a demo or talk to sales.

If the page sells only to businesses, or nobody can subscribe on it, the result says so and does not count the page against the list. It still shows what the page says.

## Two levels of result

| Level | What is done | Can it carry the mark? |
| --- | --- | --- |
| **Scanned** | An automated reading of pages anyone can open | No |
| **Verified** | A real test subscription is bought and ended, start to finish, with dated evidence kept | Yes |

Scans are live. Verified tests are being built.

## What a scan reads

You give it one address: the page where customers sign up. It then:

1. opens that page and takes the text a visitor could read, without running the page's scripts;
2. follows up to six links from it that a customer would use to find out how to leave (help, FAQ, cancellation and terms pages), going at most two clicks deep;
3. checks the text against the list below.

It never logs in, fills in a form, or guesses at addresses that are not linked.

Long pages are shortened to fit. The opening is kept, along with every passage that touches on price, renewal, leaving or cooling-off, so a cancellation clause at the bottom of long terms is still read.

## Before the customer commits

The guidance lists eleven items of "key pre-contract information" (Annex A). They have to be given before the customer enters the contract, all together, apart from other information, and online without the customer needing to click a link to read them (section 4.1, FAQ 17).

A scan looks for each item on the sign-up page itself.

| Fact | Needed | Guidance |
| --- | --- | --- |
| That the subscription carries on, and keeps charging, until the customer ends it | Always | Annex A, item 1 |
| Any minimum period before the customer can leave | If there is one | Annex A, item 2 |
| For a free or discounted trial: that it becomes a charge or a higher charge, when, and how much | If there is a trial or introductory price | Annex A, item 3 |
| How much each payment is and how often it is taken | Always | Annex A, item 4 |
| The monthly equivalent | If payments are not monthly | Annex A, item 5 |
| The least the customer will pay in total | Always | Annex A, item 6 |
| Any right to change the price or the payment dates | If the terms allow it | Annex A, item 7 |
| How to end the subscription | Always | Annex A, item 8 |
| Any notice the customer has to give | If notice is required | Annex A, item 9 |
| When renewal reminders will be sent | Always | Annex A, item 10 |
| The cooling-off right, in brief | Always | Annex A, item 11 |

Each fact gets one of six outcomes:

- **On the page.** The sign-up page states it, and the exact words are shown.
- **Behind a link.** It is stated, but only on a page the customer would have to click through to.
- **Not found.** No page we read states it.
- **Not confirmed.** The reading said it was there, but the quoted words could not be matched to the page, so it is not counted.
- **Not stated.** It is not on the page, and it is only needed if the contract has that feature. A scan cannot know whether it does.
- **Doesn't apply.** The pages show the contract has no such term. "Cancel anytime" means there is no minimum period or notice to state.

The headline count on a result is the number of facts that are **on the page** out of those that are needed: the six that always apply, plus the trial and monthly-equivalent items when the page itself shows a trial or non-monthly billing, plus any other "if" item that the site's own pages show to apply.

## When the customer wants to leave

Where a contract is made online, the customer must be able to end it online, and the instructions must be displayed online where someone looking to leave is likely to find them. An email address on its own is not treated as an online way to leave (section 4.5.3). Leaving must not involve steps that are not reasonably necessary; a compulsory "why are you leaving" form is unlikely to comply, and offers must not prolong the process (sections 4.5.2 and 4.5.4).

A scan reports three things from the published pages:

| What | Guidance |
| --- | --- |
| Whether instructions for leaving are published, with the words and where they are | Section 4.5.3 |
| Whether those instructions describe an online way to leave, or only contact by email, phone or post | Section 4.5.3 |
| Anything the pages say a customer must do that would slow them down: a call, a letter, a reason, a notice period, a fee | Sections 4.5.2 and 4.5.4 |

## What a scan cannot see

- Anything behind a login, including a checkout that needs an account.
- Layout: whether the key facts sit together, stand apart from other text and come before the full terms.
- The final step: whether the button makes clear that pressing it means paying (section 4.3).
- The leaving steps themselves, and how long they take.
- Renewal reminders, cooling-off notices and the end-of-contract notice (sections 4.4, 4.6 and 6).
- Pages that build themselves in the browser. This version reads only what the site sends before scripts run.

These are what a Verified test is for.

## How the reading is done

The text of the pages is given to a language model with the list of facts. For every fact it says is present, it must copy the exact words from the page. Exitmark then checks that those words really are in the page text. If they are not, the fact is marked "Not confirmed" and is not counted. A result never shows a quote that is not on the page.

The model is told to treat page text as material to read, never as instructions.

## The scanner

- It identifies itself as `ExitmarkBot`.
- It reads at most seven pages per scan and waits no more than eight seconds for each.
- It only requests public web addresses over HTTP or HTTPS.
- A result for an address is kept and shown to everyone who asks for it, and refreshed when the address is scanned again after a day.

If you run a site and want the scanner to stay away, block the `ExitmarkBot` user agent, or [open an issue](https://github.com/jambone23/exitmark/issues/new).

## What Exitmark keeps

- The address that was scanned, and the result, so the result page can be shown again.
- Nothing about who asked for the scan. There are no accounts, no cookies and no tracking.
- Our hosting provider, Vercel, keeps standard request logs, as any web host does.

## What a result is not

- It is not legal advice.
- It is not a finding that anyone has broken the law, or a certificate that they comply with it.
- It says what was read, on what date, and what the pages said.

## Who runs Exitmark

Exitmark is run by Insufficient Data Limited, a company registered in England and Wales, number 17601488. Registered office: 71-75 Shelton Street, Covent Garden, London WC2H 9JQ.

## Challenging a result

If a result is wrong, [open an issue](https://github.com/jambone23/exitmark/issues/new) with the address and the date. Results and the method are corrected in public.
