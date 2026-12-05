import { notFound } from "next/navigation";
import Podcast from "@/components/Podcast";
import { loadPodcasts } from "@/lib/content/load";

export const metadata = { title: "Listen · Exam room · Orbit Orders HQ" };

export default function ListenPage() {
  const show = loadPodcasts()[0];
  if (!show) notFound();
  return <Podcast show={show} />;
}
