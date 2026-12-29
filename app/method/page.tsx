import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { marked } from "marked";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { UrlForm } from "@/components/url-form";

export const metadata: Metadata = {
  title: "How a scan works",
  description:
    "The public method behind an Exitmark scan: what is read, which paragraph of government guidance each check comes from, and what a result does and does not mean.",
};

// METHOD.md in the repository is the method. This page is that file, rendered.
const source = readFileSync(path.join(process.cwd(), "METHOD.md"), "utf8");

const html = (marked.parse(source, { gfm: true, async: false }) as string).replace(
  /<h2>(.*?)<\/h2>/g,
  (_match, title: string) => {
    const id = title
      .replace(/<[^>]+>/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    return `<h2 id="${id}">${title}</h2>`;
  },
);

export default function MethodPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-12 sm:px-8 sm:py-16">
        <article className="prose" dangerouslySetInnerHTML={{ __html: html }} />
        <div className="mt-16 max-w-3xl border-t-2 border-ink pt-8">
          <UrlForm tone="on-white" />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
