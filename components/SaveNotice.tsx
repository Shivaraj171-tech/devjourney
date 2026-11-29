"use client";
// Under the top bar on every page: a calm warning when progress isn't reaching storage
// (full, blocked, or held back to protect a save we couldn't read), or when this load
// set aside a save it couldn't read and started fresh (lib/progress/store.ts). The
// same card as the backup reminder (BackupReminder.tsx). Nothing renders when all is well.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSaveStatus, type SaveStatus } from "@/lib/progress/store";

type Notice = { key: string; title: string; body: string };

export function saveNotice(s: SaveStatus): Notice | null {
  if (s.failed === "quota") {
    return {
      key: "quota",
      title: "Your progress isn't being saved",
      body: "This browser's storage for the site is full, so your last change only exists in this tab. Download a backup in Settings to keep it.",
    };
  }
  if (s.failed === "blocked") {
    return {
      key: "blocked",
      title: "Your progress isn't being saved",
      body: "This browser won't let the site store anything (a private window, or site data turned off). Your work lasts until you close the tab. Download a backup in Settings before you go.",
    };
  }
  if (s.failed === "protected") {
    return {
      key: "protected",
      title: "Your progress isn't being saved",
      body: "There is a saved game here this version can't read, and no room to keep a copy of it, so nothing is written over it. Download it in Settings, then delete the copy there to start saving again.",
    };
  }
  if (s.recovered) {
    const why =
      s.recovered === "newer-version"
        ? "The progress saved here is from a newer version of DevJourney than this page."
        : "The progress saved here was damaged and couldn't be read.";
    return {
      key: `recovered-${s.recovered}`,
      title: "Started fresh, old save kept",
      body: `${why} A copy is kept in this browser, apart from your new progress. You can download it in Settings.`,
    };
  }
  return null;
}

export default function SaveNotice() {
  const notice = saveNotice(useSaveStatus());
  const onSettings = (usePathname() ?? "").startsWith("/settings");
  const [hidden, setHidden] = useState<string | null>(null);
  if (!notice || hidden === notice.key) return null;

  return (
    <div className="mx-auto w-full max-w-[1600px] px-2 pt-3 sm:px-4 print:hidden">
      <section
        role="status"
        aria-labelledby="save-notice-title"
        data-testid="save-notice"
        data-kind={notice.key}
        className="flex flex-col gap-3 rounded-xl border border-amber-400/40 bg-panel p-4 sm:flex-row sm:items-center"
      >
        <div className="min-w-0 flex-1">
          <h2 id="save-notice-title" className="font-bold text-white">{notice.title}</h2>
          <p className="mt-0.5 text-sm text-slate-300">{notice.body}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {!onSettings && (
            <Link href="/settings" data-testid="save-notice-settings" className="min-h-10 rounded-lg border border-slate-500 px-4 py-2 text-sm font-semibold text-ink hover:bg-slate-800">
              Open Settings
            </Link>
          )}
          <button
            type="button"
            data-testid="save-notice-hide"
            onClick={() => setHidden(notice.key)}
            className="rounded-xl px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            Hide
          </button>
        </div>
      </section>
    </div>
  );
}
