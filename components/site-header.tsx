import Link from "next/link";
import { REPO_URL } from "@/lib/checks";
import { Wordmark } from "./mark";

/** Header for every page except the home page, which sets its own on green. */
export function SiteHeader() {
  return (
    <header className="border-b-2 border-ink">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <span className="text-exit">
          <Wordmark />
        </span>
        <nav aria-label="Main" className="flex gap-6 text-base font-bold">
          <Link href="/method">How a scan works</Link>
          <a href={REPO_URL} className="hidden sm:inline">
            Source code
          </a>
        </nav>
      </div>
    </header>
  );
}
