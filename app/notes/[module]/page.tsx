import ReportMistake from "@/components/ReportMistake";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import LessonFigure from "@/components/figures/LessonFigure";
import Markdown from "@/components/Markdown";
import PrintButton from "@/components/notes/PrintButton";
import { loadNotes } from "@/lib/content/notes";

export const dynamicParams = false;
export const generateStaticParams = () => loadNotes().map((n) => ({ module: n.id }));

type Props = { params: Promise<{ module: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { module: id } = await params;
  const n = loadNotes().find((x) => x.id === id);
  return { title: `${n?.subject ?? "Notes"} · Robot arm notes · DevJourney` };
}

const link = "text-ink underline underline-offset-4";

export default async function ModuleNotesPage({ params }: Props) {
  const { module: id } = await params;
  const all = loadNotes();
  const i = all.findIndex((x) => x.id === id);
  if (i < 0) notFound();
  const n = all[i];
  const [prev, next] = [all[i - 1], all[i + 1]];
  return (
    <article className="mx-auto max-w-4xl px-4 py-6 sm:py-10">
      <p className="text-sm text-slate-300 print:hidden">
        <Link href="/notes/" className={link}>
          All notes
        </Link>
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">{n.subject}</h1>
      <p className="mt-3 max-w-prose text-lg text-slate-200">After this module you can {n.can}</p>
      <div className="mt-4">
        <PrintButton />
      </div>

      {n.sections.map((s) => (
        <section key={s.heading} className="mt-8">
          <h2 className="mb-3 text-xl text-ink">{s.heading}</h2>
          <Markdown text={s.body} className="text-slate-200" />
        </section>
      ))}

      <section className="mt-10 print:hidden">
        <h2 className="text-xl text-ink">Pictures you can move</h2>
        <div className="mt-3 space-y-5">
          {n.figures.map((f) => (
            <div key={f.id}>
              <LessonFigure id={f.id} />
              <p className="mt-1 text-sm text-slate-300">
                From the lesson{" "}
                <Link href={`/ticket/${f.ticket}/#lesson`} className={link}>
                  {f.lesson}
                </Link>
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10 print:hidden">
        <h2 className="text-xl text-ink">Lessons in this module</h2>
        <ol className="mt-3 list-decimal space-y-1 pl-6 text-slate-200">
          {n.tickets.map((t) => (
            <li key={t.id}>
              <Link href={`/ticket/${t.id}/`} className={link}>
                {t.title}
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-10" data-testid="notes-reading">
        <h2 className="text-xl text-ink">Read further, for free</h2>
        <ul className="mt-3 space-y-4 text-slate-200">
          {n.reading.map((r) => (
            <li key={r.title + (r.part ?? "")}>
              <a href={r.url} rel="noreferrer" className={link}>
                {r.title}
              </a>
              , by {r.by}
              {r.part && <span className="block text-slate-100">{r.part}</span>}
              <span className="block text-sm text-slate-300">
                {r.what} {r.terms}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10">
        <ReportMistake page={`/notes/${n.id}/`} />
      </div>

      <nav aria-label="Other modules" className="mt-10 flex flex-wrap justify-between gap-3 border-t border-rule pt-4 text-sm print:hidden">
        {prev ? <Link href={`/notes/${prev.id}/`} className={link}>Previous: {prev.title}</Link> : <span />}
        {next && <Link href={`/notes/${next.id}/`} className={link}>Next: {next.title}</Link>}
      </nav>
    </article>
  );
}
