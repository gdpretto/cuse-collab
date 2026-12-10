import type { Metadata } from "next";
import Link from "next/link";
import { Public_Sans, Zilla_Slab } from "next/font/google";
import "./globals.css";

const publicSans = Public_Sans({
  subsets: ["latin"],
  variable: "--font-public-sans",
  display: "swap",
});

const zillaSlab = Zilla_Slab({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-zilla-slab",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CuseCollab",
  description:
    "Find potential collaborator organizations and similar campus events for a Syracuse University event idea.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${publicSans.variable} ${zillaSlab.variable}`}
    >
      <body>
        <header className="site-header">
          <Link className="wordmark" href="/">
            <span className="pin" aria-hidden="true" />
            CuseCollab
          </Link>
        </header>
        {children}
      </body>
    </html>
  );
}
