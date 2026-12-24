"use client";
import Link from "next/link";
import { useLevel1Status } from "./useLevel1Status";

type Item = { id: string; title: string; idea: string };
const LABEL = { new: "", started: "In progress", solved: "Code done, Recall to go", done: "Done ✓" } as const;

export default function Level1Index({ lessons }: { lessons: Item[] }) {
  const status = useLevel1Status(lessons.map((l) => l.id));
  return (
    <ol className="mt-5 space-y-3" data-testid="proto-index">
      {lessons.map((l, i) => (
        <li key={l.id}>
          <Link href={`/prototype/${l.id}/`} className="block rounded-lg border border-rule p-4 hover:border-signal" data-status={status[i]}>
            <span className="num text-slate-400">{i + 1}.</span> <span className="font-display text-lg font-bold text-ink">{l.title}</span>
            {status[i] !== "new" && <span className={`ml-2 text-xs font-semibold ${status[i] === "done" ? "text-pass" : "text-slate-300"}`}>{LABEL[status[i]]}</span>}
            <span className="mt-1 block text-sm text-slate-300">{l.idea}</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
