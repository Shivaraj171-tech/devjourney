import { notFound } from "next/navigation";
import PrototypeLesson from "@/components/prototype/PrototypeLesson";
import { loadPrototype, prototypeIds } from "@/lib/prototype/load";

// Prototype lessons in the new five-step shape. Not linked from the course; testers get the link.
export function generateStaticParams() {
  return prototypeIds().map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/prototype/[id]">) {
  const { id } = await params;
  if (!prototypeIds().includes(id)) return { title: "Prototype not found" };
  return { title: `Prototype: ${loadPrototype(id).title}`, robots: { index: false } };
}

export default async function PrototypeLessonPage({ params }: PageProps<"/prototype/[id]">) {
  const { id } = await params;
  if (!prototypeIds().includes(id)) notFound();
  const ids = prototypeIds();
  const nextId = ids[ids.indexOf(id) + 1];
  const next = nextId ? { id: nextId, title: loadPrototype(nextId).title } : null;
  return <PrototypeLesson lesson={loadPrototype(id)} next={next} />;
}
