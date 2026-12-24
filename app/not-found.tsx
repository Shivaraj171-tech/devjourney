import Link from "next/link";

export const metadata = { title: "Page not found · DevJourney" };

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:py-20" data-testid="not-found">
      <h1 className="font-display text-3xl font-bold text-ink">This page is out of reach</h1>
      <p className="mt-3 max-w-prose text-slate-200">
        There is nothing at this address. The link may be old, or have a typo in it. Your progress is safe in this browser.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link href="/robot-arms/" className="btn-signal rounded-lg px-4 py-2.5">
          Learn robot arms
        </Link>
        <Link href="/" className="font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4">
          Go to the home page
        </Link>
      </div>
    </div>
  );
}
