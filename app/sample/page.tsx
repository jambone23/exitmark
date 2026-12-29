import type { Metadata } from "next";
import { ResultSheet } from "@/components/result-sheet";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { EXIT_RULES, KEY_FACTS, METHOD_VERSION, type KeyFactId } from "@/lib/checks";
import type { FactFinding, FactStatus, ScanSuccess } from "@/lib/scan";

export const metadata: Metadata = {
  title: "Sample result",
  description: "What an Exitmark scan result looks like, shown for an invented business.",
};

/**
 * A made-up result for a made-up coffee subscription, so a visitor can see
 * what a scan gives them before pasting anything. Nothing here was read from a
 * real site; the address uses the reserved example.com name.
 */
const SIGNUP = "https://morningpost.example.com/subscribe";
const HELP = "https://morningpost.example.com/help/managing-your-subscription";
const TERMS = "https://morningpost.example.com/terms";

const findings: Record<
  KeyFactId,
  { status: FactStatus; note: string; quote?: string; sourceUrl?: string; required?: boolean }
> = {
  renews: {
    status: "on_page",
    note: "The page says the subscription keeps going and keeps charging until the customer stops it.",
    quote: "Your subscription renews every month until you cancel.",
    sourceUrl: SIGNUP,
  },
  price_and_frequency: {
    status: "on_page",
    note: "A customer sees the price and that it is taken monthly.",
    quote: "£8.50 a month for two 250g bags, delivered every four weeks.",
    sourceUrl: SIGNUP,
  },
  trial_terms: {
    status: "on_page",
    required: true,
    note: "The page says when the introductory price ends and what the charge becomes.",
    quote: "First box half price at £4.25, then £8.50 a month from your second box.",
    sourceUrl: SIGNUP,
  },
  monthly_equivalent: {
    status: "not_stated",
    note: "Nothing on the page gives a monthly equivalent.",
  },
  minimum_total: {
    status: "not_found",
    note: "The page doesn't say the least a customer is committing to pay.",
  },
  minimum_period: {
    status: "not_stated",
    note: "No minimum term is mentioned.",
  },
  price_changes: {
    status: "behind_link",
    required: true,
    note: "The terms let the price change with 30 days' warning. The sign-up page doesn't mention it.",
    quote: "We may change our prices by giving you at least 30 days' notice by email.",
    sourceUrl: TERMS,
  },
  how_to_end: {
    status: "behind_link",
    note: "The sign-up page says \"cancel anytime\" but only the help page says how.",
    quote: "To cancel, sign in, open Your Account and choose End subscription.",
    sourceUrl: HELP,
  },
  notice_to_end: {
    status: "not_stated",
    note: "No notice period is mentioned.",
  },
  reminders: {
    status: "not_found",
    note: "Nothing we read says when a customer will be reminded before a renewal payment.",
  },
  cooling_off: {
    status: "behind_link",
    note: "The 14-day right to cancel is explained in the terms, not on the sign-up page.",
    quote: "You can cancel within 14 days of your first order for a full refund.",
    sourceUrl: TERMS,
  },
};

const facts: FactFinding[] = KEY_FACTS.map((definition) => {
  const finding = findings[definition.id];
  const required = finding.required ?? definition.needed === "always";
  return {
    id: definition.id,
    label: definition.label,
    rule: definition.rule,
    required,
    onlyIf: required ? undefined : definition.onlyIf,
    status: finding.status,
    note: finding.note,
    quote: finding.quote,
    sourceUrl: finding.sourceUrl,
  };
});

const sample: ScanSuccess = {
  ok: true,
  methodVersion: METHOD_VERSION,
  readBy: "sample",
  scannedAt: "2026-12-29T10:30:00.000Z",
  url: SIGNUP,
  finalUrl: SIGNUP,
  host: "morningpost.example.com",
  title: "Subscribe | Morning Post Coffee",
  subscription: "yes",
  soldTo: "consumers",
  canSubscribeOnline: "yes",
  pageKind: "pricing_or_signup",
  summary: "A coffee delivery subscription at £8.50 a month, with the first box half price.",
  facts,
  exit: {
    instructionsFound: true,
    instructionsNote:
      "The help page tells customers to sign in and end the subscription from their account.",
    instructionsQuote: "To cancel, sign in, open Your Account and choose End subscription.",
    instructionsUrl: HELP,
    onlineRoute: "yes",
    barriers: [
      {
        kind: "notice_period",
        note: "Customers are told to cancel five days before the next box or pay for it.",
        quote: "Cancel at least 5 days before your next delivery date to avoid being charged for it.",
        sourceUrl: HELP,
      },
    ],
    rules: EXIT_RULES,
  },
  pagesRead: [
    { url: SIGNUP, title: "Subscribe" },
    { url: HELP, title: "Managing your subscription" },
    { url: TERMS, title: "Terms" },
  ],
};

export default function SamplePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <ResultSheet result={sample} sample />
      </main>
      <SiteFooter />
    </>
  );
}
