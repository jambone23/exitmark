import { parse } from "node-html-parser";

/** What a visitor could read on a page, without running its scripts. */
export type PageContent = {
  url: string;
  title: string;
  text: string;
  links: PageLink[];
};

export type PageLink = { text: string; url: string };

const DROP = "script,style,noscript,template,svg,iframe,object,embed,canvas";

export function extractPage(html: string, url: string, maxChars: number): PageContent {
  const root = parse(html, { comment: false });

  const title = clean(root.querySelector("title")?.text ?? "");

  for (const node of root.querySelectorAll(DROP)) node.remove();

  const links: PageLink[] = [];
  const seen = new Set<string>();
  for (const anchor of root.querySelectorAll("a[href]")) {
    const href = anchor.getAttribute("href") ?? "";
    if (!href || href.startsWith("#") || /^(mailto|tel|javascript|data):/i.test(href)) {
      continue;
    }
    let absolute: URL;
    try {
      absolute = new URL(href, url);
    } catch {
      continue;
    }
    if (absolute.protocol !== "https:" && absolute.protocol !== "http:") continue;
    absolute.hash = "";
    const key = absolute.toString();
    if (seen.has(key)) continue;
    seen.add(key);
    const text = clean(
      anchor.text || anchor.getAttribute("aria-label") || anchor.getAttribute("title") || "",
    ).slice(0, 120);
    links.push({ text, url: key });
    if (links.length >= 400) break;
  }

  const body = root.querySelector("body") ?? root;
  const lines: string[] = [];
  let previous = "";
  for (const raw of body.structuredText.split("\n")) {
    const line = clean(raw);
    if (!line || line === previous) continue;
    lines.push(line);
    previous = line;
  }
  const text = focusText(lines, maxChars);

  return { url, title, text, links };
}

const RELEVANT =
  /cancel|terminat|unsubscrib|end(ing)? (your|the|this|a) (subscription|membership|plan|contract)|cooling|withdraw|14[- ]day|fourteen day|refund|renew|remind|notice|minimum (term|period|commitment|contract)|commitment|price (change|increase|rise)|chang(e|es|ing) (to )?(the|our|your) (price|fee|charge)|increase (the|our|your)|per (month|year|week)|a (month|year)|monthly|annual|free trial|trial/i;

/**
 * Fits a long page into the space allowed without losing the parts that
 * matter. A terms page can run to tens of thousands of words with the
 * cancellation clause near the end, so cutting at a length would miss it.
 * Keeps the opening, then every line that touches on price, renewal, leaving
 * or cooling-off with a line either side, in the original order. Gaps are
 * marked so nothing reads as continuous that wasn't.
 */
export function focusText(lines: string[], maxChars: number): string {
  const whole = lines.join("\n");
  if (whole.length <= maxChars) return whole;

  const keep = new Set<number>();
  let opening = 0;
  for (let i = 0; i < lines.length && opening < maxChars * 0.4; i++) {
    keep.add(i);
    opening += lines[i].length + 1;
  }
  lines.forEach((line, i) => {
    if (RELEVANT.test(line)) {
      if (i > 0) keep.add(i - 1);
      keep.add(i);
      if (i + 1 < lines.length) keep.add(i + 1);
    }
  });

  const out: string[] = [];
  let used = 0;
  let previous = -1;
  for (const i of [...keep].sort((a, b) => a - b)) {
    const line = lines[i].length > 1600 ? `${lines[i].slice(0, 1600)} […]` : lines[i];
    if (used + line.length + 6 > maxChars) break;
    if (previous !== -1 && i !== previous + 1) {
      out.push("[…]");
      used += 4;
    }
    out.push(line);
    used += line.length + 1;
    previous = i;
  }
  return out.join("\n");
}

function clean(value: string): string {
  return value
    .replace(/&nbsp;/gi, " ")
    .replace(/[\u00a0\u200b\u200c\u200d\ufeff]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** The part of a host a customer would call "the site", e.g. shop.example.co.uk → example.co.uk. */
export function siteOf(hostname: string): string {
  const parts = hostname.toLowerCase().split(".");
  if (parts.length <= 2) return parts.join(".");
  const twoPart = /^(co|com|org|net|gov|ac|ltd|plc|me)\.[a-z]{2}$/;
  const tail2 = parts.slice(-2).join(".");
  if (twoPart.test(tail2)) return parts.slice(-3).join(".");
  return tail2;
}

export type RankedLink = PageLink & { score: number; kind: "exit" | "help" | "terms" };

/**
 * Picks the links a customer would follow to find out how to leave.
 * Follows only links that are really on the page; it never guesses addresses.
 */
export function rankExitLinks(links: PageLink[], pageUrl: string): RankedLink[] {
  const home = siteOf(new URL(pageUrl).hostname);
  const ranked: RankedLink[] = [];

  for (const link of links) {
    let target: URL;
    try {
      target = new URL(link.url);
    } catch {
      continue;
    }
    if (/\.(pdf|png|jpe?g|gif|webp|zip|mp4|docx?)$/i.test(target.pathname)) continue;

    const sameSite = siteOf(target.hostname) === home;
    const helpHost = /(^|\.)(help|support|faq)\./i.test(target.hostname) ||
      /zendesk\.com|intercom\.help|helpscoutdocs\.com|freshdesk\.com|gorgias\.help/i.test(target.hostname);
    if (!sameSite && !helpHost) continue;

    const label = link.text.toLowerCase();
    const path = decodeURIComponent(target.pathname + target.search).toLowerCase();
    const both = `${label} ${path}`;

    let score = 0;
    let kind: RankedLink["kind"] = "help";
    if (/cancel|unsubscrib|end(ing)? (your|my|a|the) (subscription|membership|plan)|how to leave/.test(both)) {
      score = 100;
      kind = "exit";
    } else if (/terms|conditions|t&cs|\btos\b|legal/.test(both)) {
      score = 30;
      kind = "terms";
    } else if (/faq|help|support|customer-?service|questions/.test(both)) {
      score = 40;
    } else if (/manage (your |my )?(subscription|membership|plan|account)|billing/.test(both)) {
      score = 25;
    } else if (/refund|returns|contact/.test(both)) {
      score = 15;
    }
    if (score === 0) continue;
    if (/log-?in|sign-?in|sign-?up|register|cart|basket|checkout/.test(path)) score -= 20;
    if (target.toString() === pageUrl) continue;
    // Only follow links that plainly lead towards help, terms or leaving.
    if (score >= 25) ranked.push({ ...link, score, kind });
  }

  return ranked.sort((a, b) => b.score - a.score);
}
