import "./globals.css";
import Link from "next/link";
import { Outfit, Inter } from "next/font/google";
import { getSession } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";
import ThemeToggle from "@/components/ThemeToggle";
import { getSiteUrl } from "@/lib/site";

const head = Outfit({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-head" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

export const metadata = {
  metadataBase: getSiteUrl(),
  applicationName: "TypingPro",
  title: { default: "TypingPro: hard typing tests for data entry jobs", template: "%s | TypingPro" },
  description: "Practise hard typing tests with difficult words, signs, numbers and CNICs, scored like TypingMaster. Track your progress and compete on the leaderboard.",
  openGraph: {
    type: "website",
    siteName: "TypingPro",
    title: "TypingPro: hard typing tests for data entry jobs",
    description: "Practise realistic typing tests, track your progress and build a daily typing habit.",
  },
  twitter: {
    card: "summary",
    title: "TypingPro: hard typing tests for data entry jobs",
    description: "Practise realistic typing tests, track your progress and build a daily typing habit.",
  },
};

export default async function RootLayout({ children }) {
  const user = await getSession();
  return (
    <html lang="en" className={`${head.variable} ${body.variable}`}>
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <nav className="nav" aria-label="Main navigation">
          <div className="wrap">
            <Link href="/" className="brand">Typing<b>Pro</b></Link>
            <Link className="l" href="/test">Test</Link>
            <Link className="l" href="/daily-challenge">Daily challenge</Link>
            <Link className="l" href="/leaderboard">Leaderboard</Link>
            <Link className="l" href="/tips">Tips</Link>
            <Link className="l" href="/about">About</Link>
            <Link className="l" href="/contact">Contact</Link>
            {user ? (
              <>
                <Link className="l" href="/history">My progress</Link>
                {user.role === "admin" && <Link className="l" href="/admin">Admin</Link>}
                <LogoutButton />
              </>
            ) : (
              <>
                <Link className="l" href="/login">Log in</Link>
                <Link className="l" href="/signup"><b>Sign up</b></Link>
              </>
            )}
            <ThemeToggle />
          </div>
        </nav>
        <main id="main-content">{children}</main>
        <footer className="band foot">
          <div className="wrap">
            <span>© {new Date().getFullYear()} TypingPro</span>
            <span>Practice passages are sample text; names and numbers are invented.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
