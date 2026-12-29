import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Overpass descends from highway signage lettering, which suits a product named after the way out.
const overpass = localFont({
  src: "./fonts/overpass-latin.woff2",
  weight: "100 900",
  variable: "--font-overpass",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://exitmark.io"),
  title: {
    default: "Exitmark: check a subscription page against the UK's new rules",
    template: "%s | Exitmark",
  },
  description:
    "Paste the page where customers subscribe. Exitmark reads it as a customer would and shows which of the facts UK law requires are on it, and whether your site explains how to leave. Free and open source.",
  openGraph: {
    title: "Exitmark",
    description:
      "Check a subscription sign-up page against the UK subscription rules that apply from 1 January 2027.",
    url: "https://exitmark.io",
    siteName: "Exitmark",
    locale: "en_GB",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#00804c",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={`${overpass.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
