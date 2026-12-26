"use client";
// Every place on the site, one press away on every page. Most of them (the notes, the
// projects, the exam room, the labs) used to be reachable only through a link inside a page.
// A plain disclosure: Escape and a press outside close it, and the bar remounts it on every
// navigation (its key is the path), so it never stays open over a new page.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const GROUPS: { title: string; links: { href: string; label: string; about: string }[] }[] = [
  {
    title: "Learn",
    links: [
      { href: "/", label: "Office", about: "Your next ticket and every floor" },
      { href: "/robot-arms", label: "Robot arms", about: "Every stop, from two joints to a full pick" },
      { href: "/skills", label: "Skills", about: "What you have learned so far" },
    ],
  },
  {
    title: "Practise",
    links: [
      { href: "/build", label: "Projects", about: "Start from an empty file" },
      { href: "/playground", label: "Playground", about: "Move an arm with any code you like" },
      { href: "/exam-room", label: "Exam room", about: "Mock papers and your weak spots" },
      { href: "/exam-room/cards", label: "Flashcards", about: "The formulas, spaced out over days" },
    ],
  },
  {
    title: "Look up and take with you",
    links: [
      { href: "/notes", label: "Notes", about: "One page of formulas per module" },
      { href: "/robot-arms/laptop", label: "Laptop labs", about: "The same ideas in a physics simulator" },
      { href: "/download", label: "Download", about: "The whole course on your own PC" },
    ],
  },
  {
    title: "You",
    links: [
      { href: "/profile", label: "Profile", about: "What your runs say about you" },
      { href: "/leaderboard", label: "Leaderboard", about: "You and the made-up office" },
      { href: "/settings", label: "Settings", about: "Theme, track and backup" },
    ],
  },
];

export default function SiteMenu() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onPress = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPress);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPress);
    };
  }, [open]);

  return (
    <div
      ref={root}
      onBlur={(e) => {
        // Tabbing past the last link closes it; a press on plain text inside (no new focus) doesn't.
        if (e.relatedTarget && !root.current?.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label="All pages"
        data-testid="site-menu-button"
        onClick={() => setOpen((o) => !o)}
        className={`grid h-9 w-9 place-items-center rounded-md hover:bg-slate-800 hover:text-ink ${open ? "bg-slate-800 text-ink" : "text-slate-300"}`}
      >
        <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d={open ? "M5 5l10 10M15 5L5 15" : "M3 5.5h14M3 10h14M3 14.5h9"} />
        </svg>
      </button>
      <nav
        id="site-menu"
        aria-label="All pages"
        hidden={!open}
        data-testid="site-menu"
        className="absolute inset-x-0 top-full max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-b border-rule bg-panel shadow-[0_24px_40px_-24px_rgb(0_0_0/0.6)]"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-5 px-4 py-5 lg:grid-cols-4 lg:gap-x-8 lg:py-7">
          {open &&
            GROUPS.map((g) => (
              <div key={g.title}>
                <h2 className="text-sm text-slate-300">{g.title}</h2>
                <ul className="mt-1">
                  {g.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} onClick={() => setOpen(false)} className="-mx-2 block rounded-md px-2 py-2 hover:bg-slate-800">
                        <span className="block font-semibold text-ink">{l.label}</span>
                        <span className="hidden text-sm text-slate-300 sm:block">{l.about}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
      </nav>
    </div>
  );
}
