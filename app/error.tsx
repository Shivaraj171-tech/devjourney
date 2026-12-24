"use client";
// Shown in place of a page that crashed, instead of a blank screen.
import Link from "next/link";
import { useEffect } from "react";

export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:py-20" role="alert" data-testid="page-error">
      <h1 className="font-display text-3xl font-bold text-ink">This page stopped working</h1>
      <p className="mt-3 max-w-prose text-slate-200">
        That is our bug, not yours. Your saved progress is still in this browser. Try the page again, and if it keeps happening, save a backup from Settings before anything else.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" onClick={() => retry()} className="btn-signal rounded-lg px-4 py-2.5">
          Try again
        </button>
        <Link href="/settings/" className="font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4">
          Open Settings
        </Link>
      </div>
    </div>
  );
}
