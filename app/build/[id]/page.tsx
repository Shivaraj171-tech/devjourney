import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectView from "@/components/projects/ProjectView";
import { loadProjects, projectLinks } from "@/lib/projects/load";

export const dynamicParams = false;
export const generateStaticParams = () => projectLinks().map((p) => ({ id: p.id }));

export async function generateMetadata({ params }: PageProps<"/build/[id]">): Promise<Metadata> {
  const { id } = await params;
  const p = projectLinks().find((x) => x.id === id);
  return { title: `${p?.title ?? "Project"} · Write it yourself · DevJourney`, description: p?.goal };
}

export default async function ProjectPage({ params }: PageProps<"/build/[id]">) {
  const { id } = await params;
  const project = loadProjects().find((x) => x.id === id);
  if (!project) notFound();
  const links = projectLinks();
  return <ProjectView project={project} next={links[links.findIndex((x) => x.id === id) + 1] ?? null} />;
}
