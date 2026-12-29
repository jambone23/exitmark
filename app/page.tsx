import Link from "next/link";
import { Wordmark } from "@/components/mark";
import { SiteFooter } from "@/components/site-footer";
import { UrlForm } from "@/components/url-form";
import { KEY_FACTS, REPO_URL } from "@/lib/checks";

export default function Home() {
  return (
    <>
      <div className="bg-exit text-white">
        <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 pt-6 sm:px-8">
          <Wordmark />
          <nav aria-label="Main" className="flex gap-6 text-base font-bold">
            <Link href="/method">How a scan works</Link>
            <a href={REPO_URL} className="hidden sm:inline">
              Source code
            </a>
          </nav>
        </header>

        <main className="mx-auto w-full max-w-6xl px-5 pb-16 pt-14 sm:px-8 sm:pb-24 sm:pt-20">
          <h1 className="max-w-[17ch] text-[clamp(2.6rem,7vw,5.25rem)] font-extrabold leading-[1.02] tracking-[-0.025em]">
            Check your subscription page against the UK&rsquo;s new rules.
          </h1>
          <p className="mt-6 max-w-[62ch] text-xl leading-[1.5] sm:text-[1.375rem]">
            The rules for subscriptions sold to UK consumers from 1 January 2027
            list eleven facts a customer has to be shown before they commit, and
            require an online way to leave that&rsquo;s easy to find. Paste your
            sign-up page to see what&rsquo;s on it and what isn&rsquo;t.
          </p>
          <div className="mt-10 max-w-3xl">
            <UrlForm tone="on-green" />
            <p className="mt-3 text-base">
              Free, with no account. Reads only pages anyone can open, and takes
              about 20 seconds.
            </p>
            <p className="mt-1 text-base">
              <Link href="/sample" className="font-bold underline">
                See a sample result
              </Link>
            </p>
          </div>
        </main>
      </div>

      <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <h2 className="text-4xl font-extrabold leading-[1.08] tracking-[-0.02em] sm:text-5xl">
          What a scan looks for
        </h2>

        <div className="mt-10 grid gap-x-16 gap-y-14 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <h3 className="text-2xl font-extrabold">Before they commit</h3>
            <p className="mt-2 max-w-[56ch] text-quiet">
              Each of these has to be on the page itself, all together. A link
              to your terms doesn&rsquo;t count.
            </p>
            <ul className="mt-5 border-t-2 border-ink">
              {KEY_FACTS.map((fact) => (
                <li
                  key={fact.id}
                  className="flex items-baseline justify-between gap-4 border-b border-rule py-2.5"
                >
                  <span>{fact.label}</span>
                  {fact.needed === "if_it_applies" && (
                    <span className="shrink-0 text-base text-quiet">if it applies</span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-2xl font-extrabold">When they want to leave</h3>
            <p className="mt-2 max-w-[56ch] text-quiet">
              Read from your help pages and terms, the way a customer would go
              looking.
            </p>
            <ul className="mt-5 border-t-2 border-ink">
              <li className="border-b border-rule py-2.5">
                Instructions for ending the subscription are published where a
                customer would look for them
              </li>
              <li className="border-b border-rule py-2.5">
                There is an online way to do it. An email address on its own
                isn&rsquo;t one
              </li>
              <li className="border-b border-rule py-2.5">
                Nothing published makes leaving slower than it needs to be, such
                as a call the customer must make or a reason they must give
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-wash">
        <div className="mx-auto grid w-full max-w-6xl gap-x-16 gap-y-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-extrabold leading-[1.1] tracking-[-0.015em]">
              What a scan can&rsquo;t see
            </h2>
            <p className="mt-4 max-w-[58ch]">
              A scan reads what any visitor can read. It can&rsquo;t open a
              payment step that sits behind a login, walk through your
              cancellation steps, or look at the reminder and end-of-contract
              notices you send.
            </p>
            <p className="mt-4 max-w-[58ch]">
              That takes a Verified test: a real test subscription, bought and
              ended, with the evidence kept and dated. Verified tests, and the
              mark a business can show once it passes one, come next.
            </p>
          </div>
          <div>
            <h2 className="text-3xl font-extrabold leading-[1.1] tracking-[-0.015em]">
              Rules we hold ourselves to
            </h2>
            <ul className="mt-4 max-w-[58ch] border-t-2 border-ink">
              <li className="border-b border-rule py-2.5">
                The method is public. Every check cites the paragraph of
                government guidance it comes from, and{" "}
                <Link href="/method" className="underline">
                  anyone can read it
                </Link>{" "}
                or challenge it.
              </li>
              <li className="border-b border-rule py-2.5">
                Nobody can pay for a better result.
              </li>
              <li className="border-b border-rule py-2.5">The scan stays free.</li>
              <li className="border-b border-rule py-2.5">
                A result says what a page says. It isn&rsquo;t legal advice.
              </li>
            </ul>
          </div>
        </div>
      </section>

      <SiteFooter />
    </>
  );
}
