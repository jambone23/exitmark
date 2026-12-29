import { cacheLife } from "next/cache";
import {
  EXIT_RULES,
  KEY_FACTS,
  METHOD_VERSION,
  type KeyFact,
  type KeyFactId,
} from "./checks";
import { extractPage, rankExitLinks, type PageContent } from "./extract";
import { readPages, type Reading } from "./judge";
import { fetchPage, PageFetchError, type FetchFailure } from "./safe-fetch";

const SIGNUP_PAGE_CHARS = 24_000;
const OTHER_PAGE_CHARS = 14_000;
const MIN_READABLE_CHARS = 350;

export type FactStatus =
  /** Stated on the sign-up page, and we confirmed the words are there. */
  | "on_page"
  /** Stated, but only on a page the customer would have to click through to. */
  | "behind_link"
  /** Not stated on any page we read. */
  | "not_found"
  /** The reading said it was there but the words could not be confirmed. */
  | "not_confirmed"
  /** Not stated, and only required when the contract has that feature. */
  | "not_stated"
  /** The pages show the contract has no such term, so there is nothing to state. */
  | "not_needed";

export type FactFinding = {
  id: KeyFactId;
  label: string;
  rule: string;
  status: FactStatus;
  required: boolean;
  onlyIf?: string;
  note: string;
  quote?: string;
  sourceUrl?: string;
};

export type Barrier = {
  kind: string;
  note: string;
  quote: string;
  sourceUrl: string;
};

export type ScanSuccess = {
  ok: true;
  methodVersion: string;
  /** The model that did the reading. */
  readBy: string;
  scannedAt: string;
  url: string;
  finalUrl: string;
  host: string;
  title: string;
  subscription: "yes" | "no" | "unsure";
  /** Who the page sells to. The rules cover contracts with consumers. */
  soldTo: Reading["sold_to"];
  /** Whether a customer can start the subscription on this page, rather than being sent to sales. */
  canSubscribeOnline: Reading["can_subscribe_online"];
  pageKind: Reading["page_kind"];
  summary: string;
  facts: FactFinding[];
  exit: {
    instructionsFound: boolean;
    instructionsNote: string;
    instructionsQuote?: string;
    instructionsUrl?: string;
    onlineRoute: "yes" | "no" | "unclear";
    barriers: Barrier[];
    rules: typeof EXIT_RULES;
  };
  pagesRead: { url: string; title: string }[];
};

export type ScanFailureCode = FetchFailure | "empty_page" | "reader_unavailable";

export type ScanFailure = {
  ok: false;
  code: ScanFailureCode;
  status?: number;
  url: string;
};

export type ScanResult = ScanSuccess | ScanFailure;

/**
 * Turns whatever a visitor pasted into the address a scan will read, or null
 * if it isn't a web address. Tracking parameters and fragments are dropped so
 * the same page isn't scanned twice under two spellings.
 */
export function normaliseAddress(input: string): string | null {
  let value = input.trim();
  if (!value || value.length > 2000 || /\s/.test(value)) return null;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) value = `https://${value}`;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.username || url.password) return null;
  if (!url.hostname.includes(".")) return null;
  url.hash = "";
  for (const key of [...url.searchParams.keys()]) {
    if (/^(utm_|gclid$|fbclid$|msclkid$|mc_eid$|ref$)/i.test(key)) {
      url.searchParams.delete(key);
    }
  }
  return url.toString();
}

/**
 * Reads a sign-up page and the pages a customer would follow from it, and
 * reports what they say. The result for an address is kept and shared, so a
 * result page shows the same dated reading to everyone until it is refreshed.
 */
export async function scan(url: string): Promise<ScanResult> {
  "use cache: remote";

  const result = await runScan(url);
  if (result.ok) {
    cacheLife({ stale: 300, revalidate: 60 * 60 * 24, expire: 60 * 60 * 24 * 14 });
  } else if (result.code === "reader_unavailable") {
    // The fault is ours, not the site's. Don't keep it: the next try should run afresh.
    cacheLife({ stale: 30, revalidate: 1, expire: 5 });
  } else {
    // The site didn't answer or turned us away. Keep that briefly so retries don't hammer it.
    cacheLife({ stale: 30, revalidate: 120, expire: 300 });
  }
  return result;
}

async function runScan(url: string): Promise<ScanResult> {
  let signup: PageContent;
  try {
    const fetched = await fetchPage(url);
    signup = extractPage(fetched.html, fetched.finalUrl, SIGNUP_PAGE_CHARS);
  } catch (error) {
    if (error instanceof PageFetchError) {
      return { ok: false, code: error.code, status: error.status, url };
    }
    return { ok: false, code: "network", url };
  }

  if (signup.text.length < MIN_READABLE_CHARS) {
    return { ok: false, code: "empty_page", url };
  }

  const others = await followExitLinks(signup);
  const pages = [signup, ...others];

  let reading: Reading;
  let model: string;
  try {
    ({ reading, model } = await readPages(pages));
  } catch (error) {
    console.error("exitmark: reading failed", error);
    return { ok: false, code: "reader_unavailable", url };
  }

  return assemble(url, pages, reading, model);
}

/** Follows the links a customer would use to find out how to leave: two hops, a handful of pages. */
async function followExitLinks(signup: PageContent): Promise<PageContent[]> {
  const first = rankExitLinks(signup.links, signup.url);
  const picked = pick(first, 4, new Set([signup.url]));
  const fetched = await fetchAll(picked.map((l) => l.url));

  const seen = new Set([signup.url, ...picked.map((l) => l.url), ...fetched.map((p) => p.url)]);
  const deeper = fetched
    .flatMap((page) => rankExitLinks(page.links, page.url))
    .filter((link) => link.kind === "exit")
    .sort((a, b) => b.score - a.score);
  const second = pick(deeper, 2, seen);
  const more = await fetchAll(second.map((l) => l.url));

  return [...fetched, ...more];
}

function pick<T extends { url: string; kind: string }>(
  ranked: T[],
  limit: number,
  seen: Set<string>,
): T[] {
  const chosen: T[] = [];
  let terms = 0;
  for (const link of ranked) {
    if (chosen.length >= limit) break;
    if (seen.has(link.url) || chosen.some((c) => c.url === link.url)) continue;
    if (link.kind === "terms") {
      if (terms >= 1) continue;
      terms++;
    }
    chosen.push(link);
  }
  return chosen;
}

async function fetchAll(urls: string[]): Promise<PageContent[]> {
  const settled = await Promise.allSettled(
    urls.map(async (address) => {
      const fetched = await fetchPage(address);
      return extractPage(fetched.html, fetched.finalUrl, OTHER_PAGE_CHARS);
    }),
  );
  const pages: PageContent[] = [];
  for (const outcome of settled) {
    if (outcome.status === "fulfilled" && outcome.value.text.length >= 200) {
      if (!pages.some((p) => p.url === outcome.value.url)) pages.push(outcome.value);
    }
  }
  return pages;
}

function assemble(
  url: string,
  pages: PageContent[],
  reading: Reading,
  model: string,
): ScanSuccess {
  const signup = pages[0];

  const facts: FactFinding[] = KEY_FACTS.map((definition) =>
    judgeFact(definition, reading, pages),
  );

  const instructions = reading.exit.instructions;
  const instructionsPage = pages[instructions.page];
  const instructionsConfirmed =
    instructions.found && !!instructionsPage && appears(instructions.quote, instructionsPage.text);

  const barriers: Barrier[] = [];
  for (const barrier of reading.exit.barriers) {
    const page = pages[barrier.page];
    if (!page || !appears(barrier.quote, page.text)) continue;
    barriers.push({
      kind: barrier.kind,
      note: tidy(barrier.note, 160),
      quote: trim(barrier.quote, 240),
      sourceUrl: page.url,
    });
  }

  return {
    ok: true,
    methodVersion: METHOD_VERSION,
    readBy: model,
    scannedAt: new Date().toISOString(),
    url,
    finalUrl: signup.url,
    host: new URL(signup.url).hostname.replace(/^www\./, ""),
    title: signup.title,
    subscription: reading.sells_subscription,
    soldTo: reading.sold_to,
    canSubscribeOnline: reading.can_subscribe_online,
    pageKind: reading.page_kind,
    summary: tidy(reading.summary, 180),
    facts,
    exit: {
      instructionsFound: instructionsConfirmed,
      instructionsNote: instructionsConfirmed
        ? tidy(instructions.note, 180)
        : "We found no page that tells a customer how to end the subscription.",
      instructionsQuote: instructionsConfirmed ? trim(instructions.quote, 320) : undefined,
      instructionsUrl: instructionsConfirmed ? instructionsPage.url : undefined,
      onlineRoute: instructionsConfirmed ? reading.exit.online_route : "unclear",
      barriers,
      rules: EXIT_RULES,
    },
    pagesRead: pages.map((p) => ({ url: p.url, title: p.title })),
  };
}

function judgeFact(definition: KeyFact, reading: Reading, pages: PageContent[]): FactFinding {
  const read = reading.key[definition.id];
  const required =
    definition.needed === "always" ||
    (definition.id === "trial_terms" && reading.has_trial) ||
    (definition.id === "monthly_equivalent" && reading.billed_other_than_monthly);

  const base = {
    id: definition.id,
    label: definition.label,
    rule: definition.rule,
    required,
    onlyIf: required ? undefined : definition.onlyIf,
  };

  // "Cancel anytime" settles two of the facts: there is no minimum period or notice to state.
  const settled =
    (definition.id === "minimum_period" && reading.terms.minimum_period === "no") ||
    (definition.id === "notice_to_end" && reading.terms.notice_required === "no");
  if (settled) {
    return {
      ...base,
      required: false,
      onlyIf: undefined,
      status: "not_needed",
      note:
        definition.id === "minimum_period"
          ? "The pages say a customer can leave at any time, so there is no minimum period to state."
          : "The pages say a customer can cancel at any time, so there is no notice period to state.",
    };
  }

  if (read.where === "not_found") {
    return {
      ...base,
      status: required ? "not_found" : "not_stated",
      note: tidy(read.note, 180),
    };
  }

  const page = pages[read.page];
  const confirmed = !!page && appears(read.quote, page.text);
  if (!confirmed) {
    return {
      ...base,
      status: "not_confirmed",
      note: "The reading suggested this is stated, but we couldn't match the wording on the page, so we haven't counted it.",
    };
  }

  // The claim is only as good as where the words actually are.
  const onSignupPage = read.page === 0;
  return {
    ...base,
    // A fact that only sometimes applies plainly applies here: the site states it.
    required: true,
    onlyIf: undefined,
    status: onSignupPage ? "on_page" : "behind_link",
    note: tidy(read.note, 180),
    quote: trim(read.quote, 240),
    sourceUrl: page.url,
  };
}

/**
 * True if the quoted words are really in the text. Compared loosely on
 * spacing, case and quote marks, and a quote passes if a run of eight of its
 * words appears in order, so a trimmed quote still counts but an invented one
 * does not.
 */
export function appears(quote: string, text: string): boolean {
  const needle = loosen(quote);
  if (needle.length < 8) return false;
  const haystack = loosen(text);
  if (haystack.includes(needle)) return true;

  const words = needle.split(" ");
  const run = 8;
  if (words.length < run) return false;
  for (let start = 0; start + run <= words.length; start++) {
    if (haystack.includes(words.slice(start, start + run).join(" "))) return true;
  }
  return false;
}

function loosen(value: string): string {
  return value
    .toLowerCase()
    .replace(/[\u2018\u2019\u201a\u2032]/g, "'")
    .replace(/[\u201c\u201d\u201e\u2033]/g, '"')
    .replace(/[\u2010-\u2015]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\s+/g, " ")
    .trim();
}

/** Shortens a quote without changing its words. */
function trim(value: string, max: number): string {
  const clean = value.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

function tidy(value: string, max: number): string {
  // The model is given numbered pages; a reader of the result is not.
  const clean = value
    .replace(/\bPage 0\b/g, "This page")
    .replace(/\bpage 0\b/g, "this page")
    .replace(/\s+/g, " ")
    .trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}
