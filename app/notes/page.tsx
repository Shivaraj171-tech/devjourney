import type { Metadata } from "next";
import Link from "next/link";
import StopArt from "@/components/arms/StopArt";
import { loadNotes } from "@/lib/content/notes";

export const metadata: Metadata = {
  title: "Robot arm notes · DevJourney",
  description: "One page of notes for each robot arm module: the key formulas, pictures you can move, the usual mistakes, and free courses to read further.",
};

export default function NotesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-10">
      <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">Robot arm notes</h1>
      <p className="mt-3 max-w-prose text-lg text-slate-200">
        One page per module: the formulas, pictures you can move, and the mistakes to watch for. Use them to look something up or to revise. To learn a topic for the first time,{" "}
        <Link href="/robot-arms/" className="text-ink underline underline-offset-4">
          follow the road
        </Link>{" "}
        instead.
      </p>
      <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-testid="notes-list">
        {loadNotes().map((n) => (
          <li key={n.id}>
            <Link href={`/notes/${n.id}/`} className="flex h-full items-center gap-4 rounded-lg border border-rule p-4 hover:border-slate-500 hover:bg-panel sm:block">
              <StopArt id={n.id} className="w-24 shrink-0 sm:mx-auto sm:mb-3 sm:w-40" />
              <span className="block min-w-0">
                <span className="block text-sm text-slate-300">{n.subject}</span>
                <span className="block text-lg leading-snug font-semibold text-ink">{n.title}</span>
                <span className="block text-sm text-slate-300">{n.figures.length} moving pictures</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
