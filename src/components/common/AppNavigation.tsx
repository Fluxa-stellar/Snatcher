"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Gamepad2, Gift, House, Trophy, UserRound } from "lucide-react";

const navigation = [
  { href: "/", label: "Home", icon: House },
  { href: "/game", label: "Play", icon: Gamepad2 },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/rewards", label: "Rewards", icon: Gift },
  { href: "/profile", label: "Profile", icon: UserRound },
];

export function AppNavigation() {
  const pathname = usePathname();

  return (
    <>
      <header className="site-header">
        <div className="header-inner page-width">
          <Link aria-label="Token Snatcher home" className="brand" href="/">
            <span aria-hidden="true" className="brand-mark">
              T
            </span>
            <span className="brand-name">
              token<span>snatcher</span>
            </span>
          </Link>
          <nav aria-label="Main navigation" className="desktop-nav">
            {navigation.map(({ href, label }) => (
              <Link
                aria-current={pathname === href ? "page" : undefined}
                className={`nav-link${pathname === href ? " nav-link-active" : ""}`}
                href={href}
                key={href}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="header-pill">
            <span className="online-indicator" />
            <span>Arcade in progress</span>
          </div>
        </div>
      </header>
      <nav aria-label="Mobile navigation" className="mobile-nav">
        {navigation.map(({ href, label, icon: Icon }) => (
          <Link
            aria-current={pathname === href ? "page" : undefined}
            className={`mobile-nav-link${pathname === href ? " mobile-nav-link-active" : ""}`}
            href={href}
            key={href}
          >
            <Icon aria-hidden="true" size={20} strokeWidth={2} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
