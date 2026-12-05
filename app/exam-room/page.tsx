import { notFound } from "next/navigation";
import ExamRoom, { type ExamTopic } from "@/components/ExamRoom";
import { conceptLabel } from "@/lib/content/concepts";
import { loadMockExams, loadSeasons } from "@/lib/content/load";

export const metadata = { title: "Exam room · Orbit Orders HQ" };

export default function ExamRoomPage() {
  // Every exam walkthrough, in floor order (content/seasons/s49-exam-practice).
  const topics: ExamTopic[] = loadSeasons().flatMap((s) =>
    s.tickets.flatMap((t) => (t.walkthrough ? [{ ticketId: t.id, title: t.title, topic: conceptLabel(t.newConcept), stepCount: t.walkthrough.steps.length }] : [])),
  );
  const mocks = loadMockExams();
  if (topics.length === 0 && mocks.length === 0) notFound();
  return <ExamRoom topics={topics} mocks={mocks} />;
}
