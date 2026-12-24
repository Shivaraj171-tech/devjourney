import type { Metadata } from "next";
import SaveNotice from "@/components/SaveNotice";
import ServiceWorker from "@/components/ServiceWorker";
import TopBar from "@/components/TopBar";
import { SITE_URL } from "@/lib/basePath";
import { THEME_SCRIPT } from "@/lib/theme";
// Geologica (OFL-1.1), self-hosted from the package: weights 100-900 plus its "SHRP" axis.
import "@fontsource-variable/geologica/shrp.css";
import "./globals.css";

const TITLE = "DevJourney · Learn robot arms from zero";
const DESCRIPTION =
  "A free browser course on robot arms: learn Python on a robot arm's own code, then the maths that moves a real six-joint arm. Every level is open, and nothing needs installing.";
// Built from public/og.svg (1200×630). Relative paths resolve against metadataBase, base path included.
const OG_IMAGE = { url: "/og.png", width: 1200, height: 630, alt: "DevJourney: learn robot arms from zero. The Python, the maths, the motion." };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "DevJourney · Learn robot arms from zero",
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    url: "/",
    siteName: "DevJourney",
    title: TITLE,
    description: DESCRIPTION,
    locale: "en_US",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-theme is set by THEME_SCRIPT before React hydrates, hence suppressHydrationWarning.
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col bg-page text-slate-200">
        <a href="#main" className="skip-link" data-testid="skip-link">
          Skip to content
        </a>
        <ServiceWorker />
        <TopBar />
        <SaveNotice />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
      </body>
    </html>
  );
}
