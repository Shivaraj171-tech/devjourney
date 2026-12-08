import { notFound } from "next/navigation";
import PrototypeLesson from "@/components/prototype/PrototypeLesson";
import { loadPrototype, prototypeIds } from "@/lib/prototype/load";

// Level 1 lessons in the five-step shape, linked from the home page. ?tester=1 adds the tester extras (nickname, results code).
export function generateStaticParams() {
  return prototypeIds().map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/prototype/[id]">) {
  const { id } = await params;
  if (!prototypeIds().includes(id)) return { title: "Lesson not found" };
  return { title: `Level 1: ${loadPrototype(id).title}` };
}

export default async function PrototypeLessonPage({ params }: PageProps<"/prototype/[id]">) {
  const { id } = await params;
  if (!prototypeIds().includes(id)) notFound();
  const ids = prototypeIds();
  const nextId = ids[ids.indexOf(id) + 1];
  const next = nextId ? { id: nextId, title: loadPrototype(nextId).title } : null;
  return <PrototypeLesson lesson={loadPrototype(id)} next={next} />;
}
