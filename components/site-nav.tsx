import Link from "next/link";
import { Trophy } from "lucide-react";

const links = [
  { href: "/tournament", label: "Live" },
  { href: "/history", label: "Historik" },
  { href: "/stats", label: "Topplistan" },
  { href: "/rules", label: "Regler" },
  { href: "/upload", label: "Ladda upp bilder" },
];

export function SiteNav() {
  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40">
      <nav className="mx-auto flex max-w-5xl items-center gap-1 overflow-x-auto px-4 py-3">
        <Link
          href="/"
          className="mr-2 flex shrink-0 items-center gap-1.5 font-semibold"
        >
          <Trophy className="size-5" />
          <span>Beer Pong</span>
        </Link>
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="shrink-0 rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
