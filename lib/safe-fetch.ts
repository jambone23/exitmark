import dns from "node:dns";
import net from "node:net";
import { Agent, fetch as undiciFetch } from "undici";

/**
 * Fetches a public web page on behalf of a visitor.
 *
 * The address comes from a stranger, so every hop is checked: only http(s) on
 * the default ports, no credentials, and the name must resolve to a public
 * address at the moment the connection is made (the check sits inside the
 * connection's own DNS lookup, so a name cannot pass the check and then
 * connect somewhere else).
 */

export const SCANNER_USER_AGENT =
  "ExitmarkBot/0.2 (+https://exitmark.io/method#the-scanner)";

const MAX_REDIRECTS = 5;
const MAX_BYTES = 2_000_000;
const REQUEST_TIMEOUT_MS = 8_000;

export type FetchFailure =
  | "invalid_url"
  | "blocked_address"
  | "timeout"
  | "refused"
  | "http_error"
  | "not_html"
  | "too_many_redirects"
  | "network";

export class PageFetchError extends Error {
  constructor(
    public code: FetchFailure,
    public status?: number,
  ) {
    super(`page fetch failed: ${code}${status ? ` ${status}` : ""}`);
    this.name = "PageFetchError";
  }
}

const blocked = new net.BlockList();
for (const [prefix, bits] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
] as const) {
  blocked.addSubnet(prefix, bits, "ipv4");
}
for (const [prefix, bits] of [
  ["::", 128],
  ["::1", 128],
  ["64:ff9b::", 96],
  ["2001:db8::", 32],
  ["fc00::", 7],
  ["fe80::", 10],
  ["ff00::", 8],
] as const) {
  blocked.addSubnet(prefix, bits, "ipv6");
}

export function isPublicAddress(address: string): boolean {
  const family = net.isIP(address);
  if (family === 4) return !blocked.check(address, "ipv4");
  if (family === 6) {
    const mapped = address.toLowerCase().match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return !blocked.check(mapped[1], "ipv4");
    // Any other ::ffff: form is an IPv4 address in disguise; refuse it.
    if (address.toLowerCase().startsWith("::ffff:")) return false;
    return !blocked.check(address, "ipv6");
  }
  return false;
}

const guardedLookup = ((
  hostname: string,
  options: dns.LookupOptions,
  callback: (
    err: NodeJS.ErrnoException | null,
    address: string | dns.LookupAddress[],
    family?: number,
  ) => void,
) => {
  dns.lookup(hostname, { ...options, all: true }, (err, addresses) => {
    if (err) return callback(err, "");
    const list = addresses as dns.LookupAddress[];
    if (list.length === 0 || list.some((a) => !isPublicAddress(a.address))) {
      const refusal: NodeJS.ErrnoException = new Error("blocked address");
      refusal.code = "EXITMARK_BLOCKED";
      return callback(refusal, "");
    }
    if (options.all) return callback(null, list);
    callback(null, list[0].address, list[0].family);
  });
}) as unknown as typeof dns.lookup;

const agent = new Agent({
  connect: { lookup: guardedLookup, timeout: 6_000 },
  headersTimeout: 8_000,
  bodyTimeout: 8_000,
});

/** Throws unless the address is one a scan is allowed to request. */
export function assertRequestable(url: URL): void {
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new PageFetchError("invalid_url");
  }
  if (url.username || url.password) throw new PageFetchError("invalid_url");
  if (url.port && url.port !== "443" && url.port !== "80") {
    throw new PageFetchError("invalid_url");
  }
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (net.isIP(host)) {
    // A page a customer signs up on has a name. Bare addresses are refused.
    throw new PageFetchError("blocked_address");
  }
  if (!host.includes(".") || host.endsWith(".local") || host.endsWith(".internal")) {
    throw new PageFetchError("invalid_url");
  }
}

export type FetchedPage = {
  requestedUrl: string;
  finalUrl: string;
  html: string;
};

export async function fetchPage(address: string): Promise<FetchedPage> {
  let current: URL;
  try {
    current = new URL(address);
  } catch {
    throw new PageFetchError("invalid_url");
  }

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    assertRequestable(current);

    let response;
    try {
      response = await undiciFetch(current, {
        dispatcher: agent,
        redirect: "manual",
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        headers: {
          "user-agent": SCANNER_USER_AGENT,
          accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.1",
          "accept-language": "en-GB,en;q=0.8",
        },
      });
    } catch (error) {
      throw classify(error);
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      await response.body?.cancel().catch(() => {});
      if (!location) throw new PageFetchError("http_error", response.status);
      try {
        current = new URL(location, current);
      } catch {
        throw new PageFetchError("invalid_url");
      }
      continue;
    }

    if (!response.ok) {
      await response.body?.cancel().catch(() => {});
      const refused = [401, 403, 406, 429, 451, 503].includes(response.status);
      throw new PageFetchError(refused ? "refused" : "http_error", response.status);
    }

    const type = response.headers.get("content-type") ?? "";
    if (!/text\/html|application\/xhtml\+xml/i.test(type)) {
      await response.body?.cancel().catch(() => {});
      throw new PageFetchError("not_html");
    }

    let html: string;
    try {
      html = await readCapped(response.body, charsetOf(type));
    } catch (error) {
      throw classify(error);
    }
    return { requestedUrl: address, finalUrl: current.toString(), html };
  }

  throw new PageFetchError("too_many_redirects");
}

function charsetOf(contentType: string): string {
  const match = contentType.match(/charset=["']?([\w-]+)/i);
  return match ? match[1].toLowerCase() : "utf-8";
}

async function readCapped(
  body: AsyncIterable<Uint8Array> | null,
  charset: string,
): Promise<string> {
  if (!body) return "";
  let decoder: TextDecoder;
  try {
    decoder = new TextDecoder(charset);
  } catch {
    decoder = new TextDecoder("utf-8");
  }
  let received = 0;
  let text = "";
  // Leaving the loop early closes the connection, so an oversized page is never fully downloaded.
  for await (const chunk of body) {
    received += chunk.byteLength;
    text += decoder.decode(chunk, { stream: true });
    if (received >= MAX_BYTES) break;
  }
  return text + decoder.decode();
}

function classify(error: unknown): PageFetchError {
  if (error instanceof PageFetchError) return error;
  const seen = new Set<unknown>();
  let cursor: unknown = error;
  while (cursor && typeof cursor === "object" && !seen.has(cursor)) {
    seen.add(cursor);
    const { name, code, cause } = cursor as {
      name?: string;
      code?: string;
      cause?: unknown;
    };
    if (code === "EXITMARK_BLOCKED") return new PageFetchError("blocked_address");
    if (name === "TimeoutError" || name === "AbortError") {
      return new PageFetchError("timeout");
    }
    if (
      code === "UND_ERR_CONNECT_TIMEOUT" ||
      code === "UND_ERR_HEADERS_TIMEOUT" ||
      code === "UND_ERR_BODY_TIMEOUT"
    ) {
      return new PageFetchError("timeout");
    }
    cursor = cause;
  }
  return new PageFetchError("network");
}
