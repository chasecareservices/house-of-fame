import type { Metadata } from "next";
import { Bodoni_Moda, Jost } from "next/font/google";
import { isIndexable, site, siteUrl } from "@/lib/site";
import "./globals.css";

// Jost: a Futura-style sans, like the lettering on the logo and the Fame Models cards.
const body = Jost({ variable: "--font-body", subsets: ["latin"] });
// Bodoni Moda: a high-contrast fashion serif for headings.
const display = Bodoni_Moda({ variable: "--font-display", subsets: ["latin"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  openGraph: { siteName: site.name, locale: "en_GH", type: "website" },
  twitter: { card: "summary_large_image" },
  robots: isIndexable ? { index: true, follow: true } : { index: false, follow: false },
  // Optional: Search Console "HTML tag" verification (the DNS method needs no code).
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
