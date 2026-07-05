"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/rules", label: "Regler" },
  { href: "/tournament", label: "Live" },
  { href: "/history", label: "Arkiv" },
  { href: "/stats", label: "Statistik" },
];

export function SiteNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 bg-secondary">
      <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
        <Link
          href="/"
          className="text-[17px] font-extrabold tracking-wide text-secondary-foreground"
        >
          BEERPONG
        </Link>
        <div className="flex items-center gap-6">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-[13px] font-bold tracking-wide transition-colors",
                pathname === link.href
                  ? "text-secondary-foreground"
                  : "text-secondary-foreground/70 hover:text-secondary-foreground"
              )}
            >
              {link.label.toUpperCase()}
            </Link>
          ))}
          <Link
            href="/admin/login"
            className="rounded-md bg-primary px-3.5 py-2 text-xs font-extrabold tracking-wide text-secondary"
          >
            LOGGA IN
          </Link>
        </div>
      </nav>
    </header>
  );
}
