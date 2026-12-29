import Link from "next/link";
import { OPERATOR, REPO_URL } from "@/lib/checks";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t-2 border-ink">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-5 py-8 text-base sm:px-8 md:flex-row md:items-baseline md:justify-between">
        <div className="max-w-[60ch] space-y-2 text-quiet">
          <p>
            Exitmark reports what a page says. It is not legal advice, and a
            scan is not a finding that anyone has broken the law.
          </p>
          <p className="text-sm">
            Exitmark is run by {OPERATOR.name}, a company registered in{" "}
            {OPERATOR.registeredIn}, number {OPERATOR.number}. Registered
            office: {OPERATOR.registeredOffice}.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 font-bold">
          <Link href="/method">How a scan works</Link>
          <a href={REPO_URL}>Source code</a>
          <a href={`${REPO_URL}/issues/new`}>Challenge a result</a>
        </nav>
      </div>
    </footer>
  );
}
