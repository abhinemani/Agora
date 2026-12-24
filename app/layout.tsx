import type { Metadata } from "next";
import { AccountGate, AuthDialog } from "@/components/Account";
import { Header } from "@/components/Header";
import { Ledger } from "@/components/Ledger";
import { SiteFooter } from "@/components/SiteFooter";
import { StoreProvider } from "@/components/store";
import { SITE } from "@/lib/site";
import "./globals.css";

const TITLE = "Agora: the easiest compliant way to buy it";
const ABOUT = "Say what your city, county or district needs to buy. Agora says who can buy it, under which contract, and what happens next. Searching is free.";

// The title, words and picture (app/opengraph-image.tsx) a shared link shows, for every page that doesn't set its own.
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: ABOUT,
  openGraph: { type: "website", siteName: "Agora", title: TITLE, description: ABOUT },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Apply a saved Light or Dark choice before first paint, so there's no flash. "System" leaves it to the OS. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Public+Sans:ital,wght@0,400;0,600;0,700;1,400&family=Merriweather:wght@400;700&family=Roboto+Mono:wght@400;700&family=Newsreader:opsz,wght@6..72,600&display=swap" />
      </head>
      <body className="min-h-screen overflow-x-clip antialiased">
        <StoreProvider>
          <Header />
          <div aria-hidden className="bp-fade" />
          <main className="mx-auto max-w-6xl px-4 py-8">
            <AccountGate>{children}</AccountGate>
          </main>
          <SiteFooter />
          <Ledger />
          <AuthDialog />
        </StoreProvider>
      </body>
    </html>
  );
}
