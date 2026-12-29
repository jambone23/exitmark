"use client";

import { useState } from "react";

export function CopyLink({ address }: { address: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:gap-0">
      <input
        readOnly
        value={address}
        aria-label="Address of this result"
        onFocus={(event) => event.currentTarget.select()}
        className="h-12 min-w-0 flex-1 border-2 border-ink bg-white px-3 text-base"
      />
      <button
        type="button"
        onClick={copy}
        className="h-12 shrink-0 cursor-pointer border-2 border-ink bg-white px-5 text-base font-extrabold hover:bg-ink hover:text-white sm:border-l-0"
      >
        <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
      </button>
    </div>
  );
}
