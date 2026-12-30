"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isStudio = pathname === "/studio";

  return (
    <header>
      <div className="wrap nav">
        <Link className="brand" href="/" aria-label="Ventergy Group home">
          <strong>Ventergy Group</strong>
        </Link>
        <nav aria-label="Main navigation">
          <Link href={isHome ? "#projects" : "/#projects"}>Projects</Link>
          <Link
            href="/studio"
            aria-current={isStudio ? "page" : undefined}
          >
            The Studio
          </Link>
          <a href="https://i419.org/">i419</a>
        </nav>
      </div>
    </header>
  );
}
