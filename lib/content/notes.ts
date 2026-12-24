// Build time only: the notes pages (/notes/), one per Manipulators module. The text is the module's
// own "on one page" lesson (the concept check's concept.md), so notes and course never disagree;
// the pictures are the module's live figures, and content/notes/reading.yaml adds free courses.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { load } from "js-yaml";
import { ROAD } from "@/lib/arms/road";
import { FIGURES_BY_MODULE } from "@/lib/figures";
import { loadSeasons } from "./load";

type Source = { title: string; by: string; url: string; what: string; terms: string };
export type Reading = Source & { part?: string };
export type ModuleNotes = {
  id: string;
  title: string;
  subject: string;
  can: string;
  sections: { heading: string; body: string }[];
  /** The module's figures, each with the lesson step that shows it. */
  figures: { id: string; ticket: string; lesson: string }[];
  /** Tickets in order: what to go back to. */
  tickets: { id: string; title: string }[];
  reading: Reading[];
};

/** A lesson page split at its headings: a paragraph that is one line of bold text. */
export function noteSections(text: string): { heading: string; body: string }[] {
  const out: { heading: string; body: string }[] = [];
  let code = false;
  for (const line of text.split("\n")) {
    if (line.startsWith("```")) code = !code;
    const head = code ? null : /^\*\*([^*]+)\*\*$/.exec(line.trim());
    if (head) out.push({ heading: head[1], body: "" });
    else if (out.length) out[out.length - 1].body += `${line}\n`;
  }
  // The first heading is the page's own title, with nothing under it.
  return out.map((s) => ({ ...s, body: s.body.trim() })).filter((s) => s.body);
}

export function loadNotes(): ModuleNotes[] {
  const raw = load(readFileSync(join(process.cwd(), "content", "notes", "reading.yaml"), "utf-8")) as {
    sources: Record<string, Source>;
    modules: Record<string, { source: string; part?: string }[]>;
  };
  const seasons = loadSeasons();
  return Object.keys(FIGURES_BY_MODULE).map((id) => {
    const stop = ROAD.find((s) => s.id === id);
    const season = seasons.find((s) => s.id === stop?.floor);
    const last = season?.tickets.at(-1);
    if (!stop || !season || !last?.concept) throw new Error(`notes: module ${id} has no summary lesson`);
    const shownIn = new Map(season.tickets.flatMap((t) => (t.steppedLesson?.steps ?? []).flatMap((s) => (s.figure ? [[s.figure, t] as const] : []))));
    return {
      id,
      title: stop.title,
      subject: stop.subject,
      can: stop.can,
      sections: noteSections(last.concept),
      figures: FIGURES_BY_MODULE[id].map((f) => {
        const t = shownIn.get(f.id);
        if (!t) throw new Error(`notes: no lesson shows figure ${f.id}`);
        return { id: f.id, ticket: t.id, lesson: t.title };
      }),
      tickets: season.tickets.map((t) => ({ id: t.id, title: t.title })),
      reading: (raw.modules[id] ?? []).map(({ source, part }) => {
        const s = raw.sources[source];
        if (!s) throw new Error(`notes: unknown source ${source}`);
        return { ...s, ...(part ? { part } : {}) };
      }),
    };
  });
}
