"use client";
// The projects in road order, each with whether this learner has finished it.
import Link from "next/link";
import StopArt from "@/components/arms/StopArt";
import type { ProjectLink } from "@/lib/projects/load";
import { parseSavedProject, projectKey, readKey } from "@/lib/projects/saved";
import { useIsClient } from "@/lib/useIsClient";

export default function ProjectList({ projects }: { projects: (ProjectLink & { subject: string })[] }) {
  const isClient = useIsClient();
  return (
    <ol className="mt-8 grid border-t border-rule lg:grid-cols-2 lg:gap-x-10" data-testid="projects">
      {projects.map((p) => {
        const saved = isClient ? parseSavedProject(readKey(projectKey(p.id))) : null;
        return (
          <li key={p.id} className="flex items-start gap-4 border-b border-rule py-5 sm:gap-5">
            <StopArt id={p.stop} className="w-20 shrink-0 sm:w-28" />
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold">
                <Link href={`/build/${p.id}/`} className="text-ink underline decoration-signal decoration-2 underline-offset-4">
                  {p.title}
                </Link>
              </h2>
              <p className="mt-1 max-w-prose text-slate-200">{p.goal}</p>
              <p className="mt-1 text-sm text-slate-300">
                {p.subject}. About {p.minutes} minutes.
                {saved && <span className={saved.solved ? "font-semibold text-pass" : "font-semibold text-ink"}> {saved.solved ? "Done." : "Started."}</span>}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
