"use client";

import Link from "next/link";

export default function CheckError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
      <h1 className="max-w-[20ch] text-4xl font-extrabold leading-[1.08] tracking-[-0.02em] sm:text-5xl">
        The scan couldn&rsquo;t finish.
      </h1>
      <p className="mt-5 max-w-[58ch]">
        Something failed on our side while reading the page. Nothing is wrong
        with the page you pasted. Scan it again, and if it fails twice, go back
        and try in a few minutes.
      </p>
      <div className="mt-8 flex flex-wrap gap-4">
        <button
          type="button"
          onClick={() => retry()}
          className="h-14 cursor-pointer border-[3px] border-ink bg-ink px-6 text-lg font-extrabold text-white hover:bg-exit hover:border-exit"
        >
          Scan again
        </button>
        <Link
          href="/"
          className="inline-flex h-14 items-center border-[3px] border-ink px-6 text-lg font-extrabold no-underline hover:bg-ink hover:text-white"
        >
          Back to the start
        </Link>
      </div>
    </div>
  );
}
