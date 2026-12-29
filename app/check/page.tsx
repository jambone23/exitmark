import type { Metadata } from "next";
import { Suspense } from "react";
import { Heading, ResultSheet, Shell } from "@/components/result-sheet";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { UrlForm } from "@/components/url-form";
import { normaliseAddress, scan, type ScanFailure } from "@/lib/scan";

// A scan reads up to seven pages and then checks them; allow it two minutes.
export const maxDuration = 120;

export const metadata: Metadata = {
  title: "Scan result",
  // Results are shareable by link but kept out of search engines while the method is a draft.
  robots: { index: false, follow: false },
};

export default function CheckPage({ searchParams }: PageProps<"/check">) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Suspense fallback={<Reading />}>
          <Result searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

async function Result({ searchParams }: Pick<PageProps<"/check">, "searchParams">) {
  const { url } = await searchParams;
  const pasted = (Array.isArray(url) ? url[0] : url)?.trim();

  if (!pasted) {
    return (
      <Shell>
        <Heading>Paste a sign-up page to scan it.</Heading>
        <div className="mt-8 max-w-3xl">
          <UrlForm tone="on-white" />
        </div>
      </Shell>
    );
  }

  const address = normaliseAddress(pasted);
  if (!address) {
    return (
      <Problem
        title="That isn’t a web address we can read."
        pasted={pasted}
      >
        Paste the full address of the page where customers sign up, such as
        yoursite.com/pricing.
      </Problem>
    );
  }

  const result = await scan(address);
  if (!result.ok) return <Failure failure={result} pasted={pasted} />;
  return <ResultSheet result={result} />;
}

/* ───────────────────────────── while a scan runs ───────────────────────────── */

function Reading() {
  return (
    <Shell>
      <Heading>Reading the page.</Heading>
      <div className="mt-8 h-3 max-w-3xl bg-exit-tint" role="presentation">
        <div className="reading-bar h-3 w-full bg-exit" />
      </div>
      <ul className="mt-8 max-w-[58ch] border-t-2 border-ink" aria-label="What a scan does">
        <li className="border-b border-rule py-2.5">Opening the sign-up page</li>
        <li className="border-b border-rule py-2.5">
          Following the links a customer would use to find out how to leave
        </li>
        <li className="border-b border-rule py-2.5">
          Checking what&rsquo;s written against each rule
        </li>
      </ul>
      <p className="mt-6 text-quiet" role="status">
        This takes about 20 seconds. Keep the tab open.
      </p>
    </Shell>
  );
}

/* ───────────────────────────── when a scan can't run ───────────────────────────── */

function Failure({ failure, pasted }: { failure: ScanFailure; pasted: string }) {
  switch (failure.code) {
    case "invalid_url":
    case "blocked_address":
      return (
        <Problem title="That isn’t a web address we can read." pasted={pasted}>
          Paste the full address of the page where customers sign up, such as
          yoursite.com/pricing.
        </Problem>
      );
    case "refused":
      return (
        <Problem title="The site turned our reader away." pasted={pasted}>
          It answered with a {failure.status}, which usually means it blocks
          automated visitors. If it&rsquo;s your site, allow the user agent
          ExitmarkBot and scan again.
        </Problem>
      );
    case "http_error":
      return (
        <Problem title="That page didn’t load." pasted={pasted}>
          The site answered with {failure.status ?? "an error"}. Check the
          address opens in your own browser, then scan again.
        </Problem>
      );
    case "not_html":
      return (
        <Problem title="That address isn’t a web page." pasted={pasted}>
          It returned a file rather than a page. Paste the address of the page
          with the prices and the sign-up button.
        </Problem>
      );
    case "too_many_redirects":
      return (
        <Problem title="That address kept redirecting." pasted={pasted}>
          We followed five redirects and never reached a page. Open it in your
          browser and paste the address you end up on.
        </Problem>
      );
    case "empty_page":
      return (
        <Problem title="The page arrived empty." pasted={pasted}>
          It builds itself in the visitor&rsquo;s browser, and this first
          version of the scan reads only what a site sends before any scripts
          run. A reader that runs the page the way a browser does is on the way.
        </Problem>
      );
    case "reader_unavailable":
      return (
        <Problem title="The scan couldn’t finish." pasted={pasted}>
          We read the page, but the step that checks it against the rules
          failed on our side. Nothing is wrong with your page. Try it again
          shortly.
        </Problem>
      );
    default:
      return (
        <Problem title="The site didn’t answer in time." pasted={pasted}>
          We waited eight seconds for it. Scan it again in a minute.
        </Problem>
      );
  }
}

function Problem({
  title,
  pasted,
  children,
}: {
  title: string;
  pasted: string;
  children: React.ReactNode;
}) {
  return (
    <Shell>
      <Heading>{title}</Heading>
      <p className="mt-5 max-w-[58ch]">{children}</p>
      <div className="mt-8 max-w-3xl">
        <UrlForm tone="on-white" defaultValue={pasted.slice(0, 500)} />
      </div>
    </Shell>
  );
}
