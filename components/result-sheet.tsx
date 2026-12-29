import Link from "next/link";
import { CopyLink } from "@/components/copy-link";
import { UrlForm } from "@/components/url-form";
import { REPO_URL } from "@/lib/checks";
import type { FactFinding, FactStatus, ScanSuccess } from "@/lib/scan";

/**
 * A scan result, laid out like an inspection sheet: one row per check, each
 * with what was found, the words it was found in and the rule it comes from.
 */
export function ResultSheet({ result, sample = false }: { result: ScanSuccess; sample?: boolean }) {
  const required = result.facts.filter((f) => f.required);
  const onPage = required.filter((f) => f.status === "on_page").length;
  const behindLink = required.filter((f) => f.status === "behind_link").length;
  // The rules cover consumers, at the point they commit. Only count a page against them when both hold.
  const standing: Standing =
    result.subscription === "no"
      ? "not_subscription"
      : result.soldTo === "businesses"
        ? "business"
        : result.canSubscribeOnline === "no"
          ? "no_online_signup"
          : "counted";
  const counted = standing === "counted";
  const shareAddress = `https://exitmark.io/check?url=${encodeURIComponent(result.url)}`;
  const when = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/London",
  }).format(new Date(result.scannedAt));

  const challenge = `${REPO_URL}/issues/new?title=${encodeURIComponent(
    `Result challenge: ${result.host}`,
  )}&body=${encodeURIComponent(`Result: ${shareAddress}\nScanned: ${when}\n\nWhat is wrong:\n`)}`;

  return (
    <Shell>
      {sample && (
        <p className="mb-8 max-w-[62ch] border-l-4 border-ink bg-wash px-4 py-3 text-base">
          <strong>This is a sample.</strong> The business and its pages are
          invented to show what a result looks like. No real site was read.
        </p>
      )}
      <p className="break-all text-xl font-bold text-exit">{displayAddress(result.finalUrl)}</p>

      <Heading>{headline(standing, onPage, required.length)}</Heading>

      <div className="mt-5 max-w-[62ch] space-y-3 text-xl leading-[1.5]">
        {standing === "not_subscription" && (
          <p>
            We read it anyway. If customers do subscribe here, paste the page
            with the prices and the sign-up button instead.
          </p>
        )}
        {standing === "business" && (
          <>
            <p>
              The UK subscription rules apply to contracts with consumers. A
              sale to a company isn&rsquo;t covered by them.
              {result.canSubscribeOnline === "no" &&
                " Nobody can subscribe on this page in any case: it sends people to talk to the business first."}
            </p>
            <p>
              If individuals can also buy this for themselves, the rules do
              apply to those sales. The list below shows what this page would
              be telling them.
            </p>
          </>
        )}
        {standing === "no_online_signup" && (
          <>
            <p>
              It sends people to get in touch or book a demo instead of letting
              them sign up and pay. The facts below are owed at the point a
              customer commits, and that point isn&rsquo;t on this page.
            </p>
            <p>
              If customers can subscribe online somewhere else, scan that
              address. The list below shows what this page says as it stands.
            </p>
          </>
        )}
        {counted && (
          <>
            {behindLink > 0 && (
              <p>
                {behindLink === 1 ? "One more is" : `${behindLink} more are`} stated
                only on a linked page. The rules want them on the page itself.
              </p>
            )}
            <p>{leavingSentence(result)}</p>
          </>
        )}
      </div>

      <dl className="mt-8 grid max-w-3xl grid-cols-[auto_1fr] gap-x-6 gap-y-1 border-y border-rule py-4 text-base">
        <dt className="font-bold">Level</dt>
        <dd>Scanned: an automated reading of public pages, not a Verified test</dd>
        <dt className="font-bold">Read on</dt>
        <dd>{when}, UK time</dd>
        <dt className="font-bold">What it sells</dt>
        <dd>{result.summary}</dd>
        <dt className="font-bold">Method</dt>
        <dd>
          Version {result.methodVersion}, draft
          {sample ? "" : `, read by ${result.readBy}`}.{" "}
          <Link href="/method" className="underline">
            How a scan works
          </Link>
        </dd>
      </dl>

      {counted && result.pageKind !== "checkout" && (
        <p className="mt-6 max-w-[62ch] border-l-4 border-caution bg-caution-tint px-4 py-3 text-base">
          This reads like a pricing or product page, not the final payment step.
          The facts below have to be shown at the point a customer commits, so
          if your checkout shows more than this page does, scan that address
          too.
        </p>
      )}

      <SectionHeading rule="Guidance section 4.1 and Annex A">Before they commit</SectionHeading>
      <ul className="border-t-2 border-ink">
        {result.facts.map((fact) => (
          <FactRow key={fact.id} fact={fact} link={!sample} counted={counted} />
        ))}
      </ul>

      <SectionHeading rule="Guidance section 4.5">When they want to leave</SectionHeading>
      <ul className="border-t-2 border-ink">
        <Row
          tag={
            result.exit.instructionsFound ? (
              <Tag tone="found">Published</Tag>
            ) : (
              <Tag tone="missing">Not found</Tag>
            )
          }
          label={result.exit.rules.instructions.label}
          rule={result.exit.rules.instructions.rule}
          note={result.exit.instructionsNote}
          quote={result.exit.instructionsQuote}
          sourceUrl={result.exit.instructionsUrl}
          link={!sample}
        />
        <Row
          tag={
            result.exit.onlineRoute === "yes" ? (
              <Tag tone="found">Described</Tag>
            ) : result.exit.onlineRoute === "no" ? (
              <Tag tone="missing">Contact only</Tag>
            ) : (
              <Tag tone="quiet">Not stated</Tag>
            )
          }
          label={result.exit.rules.onlineRoute.label}
          rule={result.exit.rules.onlineRoute.rule}
          note={
            result.exit.onlineRoute === "yes"
              ? "The published instructions describe ending it through the site or app."
              : result.exit.onlineRoute === "no"
                ? "The only routes given are ones that need contact with the business. An email address alone is not treated as an online way to leave."
                : "Nothing we read says whether a customer can end it online."
          }
        />
        {result.exit.barriers.length === 0 ? (
          <Row
            tag={<Tag tone="quiet">None stated</Tag>}
            label={result.exit.rules.barriers.label}
            rule={result.exit.rules.barriers.rule}
            note="Nothing on the pages we read asks a customer to phone, write, give a reason or wait out a notice period. A scan can't see the steps themselves."
          />
        ) : (
          result.exit.barriers.map((barrier, index) => (
            <Row
              key={index}
              tag={<Tag tone="missing">{BARRIER_LABELS[barrier.kind] ?? "Extra step"}</Tag>}
              label={result.exit.rules.barriers.label}
              rule={result.exit.rules.barriers.rule}
              note={barrier.note}
              quote={barrier.quote}
              sourceUrl={barrier.sourceUrl}
              link={!sample}
            />
          ))
        )}
      </ul>

      <div className="mt-16 grid gap-x-16 gap-y-12 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-extrabold">What this scan didn&rsquo;t look at</h2>
          <ul className="mt-4 border-t-2 border-ink text-base">
            <li className="border-b border-rule py-2.5">
              Any step behind a login, including a checkout that needs an account
            </li>
            <li className="border-b border-rule py-2.5">
              How the facts are laid out: whether they sit together and stand
              apart from the small print
            </li>
            <li className="border-b border-rule py-2.5">
              The leaving steps themselves, and how long they take
            </li>
            <li className="border-b border-rule py-2.5">
              Renewal reminders and the notice sent when a subscription ends
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-2xl font-extrabold">Pages read</h2>
          <ul className="mt-4 border-t-2 border-ink text-base">
            {result.pagesRead.map((page) => (
              <li key={page.url} className="border-b border-rule py-2.5">
                {sample ? (
                  <span className="break-all">{displayAddress(page.url)}</span>
                ) : (
                  <a href={page.url} rel="nofollow noopener" className="break-all underline">
                    {displayAddress(page.url)}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {!sample && (
        <div className="mt-16 max-w-3xl">
          <h2 className="text-2xl font-extrabold">Share this result</h2>
          <p className="mt-2 text-base text-quiet">
            Anyone with the link sees this same dated reading. It refreshes when
            the page is scanned again after a day.
          </p>
          <div className="mt-4">
            <CopyLink address={shareAddress} />
          </div>
          <p className="mt-4 text-base">
            Think something here is wrong?{" "}
            <a href={challenge} className="font-bold underline">
              Challenge this result
            </a>
            .
          </p>
        </div>
      )}

      <div className="mt-16 max-w-3xl border-t-2 border-ink pt-8">
        <UrlForm tone="on-white" id="another" />
      </div>
    </Shell>
  );
}

type Standing = "not_subscription" | "business" | "no_online_signup" | "counted";

function headline(standing: Standing, onPage: number, needed: number): string {
  switch (standing) {
    case "not_subscription":
      return "This page doesn’t look like it sells a subscription.";
    case "business":
      return "This page sells to businesses, so the consumer rules may not cover it.";
    case "no_online_signup":
      return "Nobody can subscribe on this page.";
    default:
      return onPage === needed
        ? `All ${needed} facts this page has to state are on it.`
        : `${onPage} of the ${needed} facts this page has to state are on it.`;
  }
}

function leavingSentence(result: ScanSuccess): string {
  if (!result.exit.instructionsFound) {
    return "We couldn’t find anything on the site telling customers how to leave.";
  }
  if (result.exit.onlineRoute === "yes") {
    return "The site tells customers how to leave, and describes an online way to do it.";
  }
  if (result.exit.onlineRoute === "no") {
    return "The site tells customers how to leave, but only by getting in touch with the business.";
  }
  return "The site tells customers how to leave, but doesn’t say whether they can do it online.";
}

const BARRIER_LABELS: Record<string, string> = {
  must_phone: "Phone call",
  must_write_or_post: "Letter or post",
  email_only: "Email only",
  reason_required: "Reason asked for",
  notice_period: "Notice period",
  exit_fee: "Leaving fee",
  other: "Extra step",
};

const STATUS: Record<FactStatus, { tone: Tone; text: string }> = {
  on_page: { tone: "found", text: "On the page" },
  behind_link: { tone: "partial", text: "Behind a link" },
  not_found: { tone: "missing", text: "Not found" },
  not_confirmed: { tone: "quiet", text: "Not confirmed" },
  not_stated: { tone: "quiet", text: "Not stated" },
  not_needed: { tone: "quiet", text: "Doesn’t apply" },
};

function FactRow({
  fact,
  link,
  counted,
}: {
  fact: FactFinding;
  link: boolean;
  counted: boolean;
}) {
  // Where the rules may not apply, a missing fact is a plain observation, not a gap.
  const status =
    !counted && fact.status === "not_found"
      ? { tone: "quiet" as Tone, text: "Not on the page" }
      : STATUS[fact.status];
  return (
    <Row
      tag={<Tag tone={status.tone}>{status.text}</Tag>}
      label={fact.label}
      rule={fact.rule}
      note={fact.status === "not_stated" && fact.onlyIf ? `${fact.note} ${fact.onlyIf}` : fact.note}
      quote={fact.quote}
      sourceUrl={fact.sourceUrl}
      link={link}
    />
  );
}

function Row({
  tag,
  label,
  rule,
  note,
  quote,
  sourceUrl,
  link = true,
}: {
  tag: React.ReactNode;
  label: string;
  rule: string;
  note: string;
  quote?: string;
  sourceUrl?: string;
  link?: boolean;
}) {
  return (
    <li className="grid gap-x-8 gap-y-2 border-b border-rule py-5 md:grid-cols-[11.5rem_1fr]">
      <div>{tag}</div>
      <div className="max-w-[68ch]">
        <h3 className="font-extrabold leading-snug">{label}</h3>
        <p className="mt-1">{note}</p>
        {quote && (
          <blockquote className="mt-3 border-l-4 border-exit bg-exit-tint px-4 py-2.5 text-base">
            &ldquo;{quote}&rdquo;
            {sourceUrl && (
              <footer className="mt-1 break-all text-sm text-quiet">
                From{" "}
                {link ? (
                  <a href={sourceUrl} rel="nofollow noopener" className="underline">
                    {displayAddress(sourceUrl)}
                  </a>
                ) : (
                  displayAddress(sourceUrl)
                )}
              </footer>
            )}
          </blockquote>
        )}
        <p className="mt-2 text-sm text-quiet">{rule}</p>
      </div>
    </li>
  );
}

type Tone = "found" | "partial" | "missing" | "quiet";

/** A status is always a shape and a word as well as a colour. */
function Tag({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  const styles: Record<Tone, string> = {
    found: "bg-exit text-white border-exit",
    partial: "bg-caution-tint text-ink border-ink",
    missing: "bg-caution text-ink border-ink",
    quiet: "bg-white text-quiet border-rule",
  };
  const glyph: Record<Tone, React.ReactNode> = {
    found: <path d="M3 8.5l3.2 3.2L13 4.8" />,
    partial: <path d="M3 8h7M8 4.5L11.5 8 8 11.5" />,
    missing: <path d="M3.5 8h9" />,
    quiet: <path d="M8 3.5v.01M8 8v.01M8 12.5v.01" />,
  };
  return (
    <span
      className={`inline-flex items-center gap-2 border-2 px-2.5 py-1 text-base font-extrabold leading-none ${styles[tone]}`}
    >
      <svg
        viewBox="0 0 16 16"
        className="h-4 w-4 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="square"
        aria-hidden="true"
      >
        {glyph[tone]}
      </svg>
      <span className="translate-y-[0.08em]">{children}</span>
    </span>
  );
}

function SectionHeading({ children, rule }: { children: React.ReactNode; rule: string }) {
  return (
    <div className="mb-4 mt-16 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
      <h2 className="text-3xl font-extrabold leading-[1.1] tracking-[-0.015em]">{children}</h2>
      <p className="text-base text-quiet">{rule}</p>
    </div>
  );
}

export function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="mt-2 max-w-[22ch] text-4xl font-extrabold leading-[1.06] tracking-[-0.02em] sm:text-[3.5rem]">
      {children}
    </h1>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 sm:py-16">{children}</div>;
}

function displayAddress(address: string): string {
  try {
    const url = new URL(address);
    const path = url.pathname === "/" ? "" : url.pathname;
    return `${url.hostname.replace(/^www\./, "")}${path}${url.search}`;
  } catch {
    return address;
  }
}
