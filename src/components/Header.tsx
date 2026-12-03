"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isStudio = pathname === "/studio";
  const isTechhub = pathname === "/techhub";

  return (
    <header>
      <div className="wrap nav">
        <Link className="brand" href="/" aria-label="Ventergy Group home">
          <strong>Ventergy Group</strong>
        </Link>
        <nav aria-label="Main navigation">
          <Link href={isHome ? "#projects" : "/#projects"}>Projects</Link>
          <Link
            href={isHome ? "#studio" : "/studio"}
            aria-current={isStudio ? "page" : undefined}
          >
            The Studio
          </Link>
          <Link
            href={isHome ? "#techhub" : isTechhub ? "/techhub" : "/#techhub"}
            aria-current={isTechhub ? "page" : undefined}
          >
            Innovate 41 North
          </Link>
        </nav>
      </div>
    </header>
  );
}
