import type { Metadata } from "next";
import { Oswald, Source_Sans_3 } from "next/font/google";
import { getSiteUrl } from "@/lib/site";
import "./globals.css";

const oswald = Oswald({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const sourceSans = Source_Sans_3({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const title = "PlayoffPath | Free NFL Playoff Bracket & Dynamic Re-Seeding Simulator";
const description =
  "Build a free 2026-27 NFL playoff bracket for the road to Super Bowl LXI. Pick winners, watch Divisional games re-seed, and share AFC and NFC scenarios from the Dec. 30 playoff picture.";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title,
  description,
  applicationName: "PlayoffPath",
  keywords: [
    "NFL playoff bracket",
    "NFL re-seeding",
    "Super Bowl LXI",
    "2026 NFL playoffs",
    "AFC playoff picture",
    "NFC playoff picture",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title,
    description,
    type: "website",
    locale: "en_US",
    siteName: "PlayoffPath",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

const themeScript = `try{var t=localStorage.getItem("playoffpath-theme");if(t==="dark"){document.documentElement.classList.add("dark")}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${oswald.variable} ${sourceSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col bg-paper text-ink">{children}</body>
    </html>
  );
}
