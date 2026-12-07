import "./globals.css";
import Link from "next/link";
import { Outfit, Inter } from "next/font/google";
import { getSession } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

const head = Outfit({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-head" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

export const metadata = {
  title: { default: "TypingPro: hard typing tests for data entry jobs", template: "%s | TypingPro" },
  description: "Practise hard typing tests with difficult words, signs, numbers and CNICs, scored like TypingMaster. Track your progress and compete on the leaderboard.",
};

export default async function RootLayout({ children }) {
  const user = await getSession();
  return (
    <html lang="en" className={`${head.variable} ${body.variable}`}>
      <body>
        <nav className="nav">
          <div className="wrap">
            <Link href="/" className="brand">Typing<b>Pro</b></Link>
            <Link className="l" href="/test">Test</Link>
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
          </div>
        </nav>
        <main>{children}</main>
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
