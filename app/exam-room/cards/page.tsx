import { notFound } from "next/navigation";
import Flashcards from "@/components/Flashcards";
import { loadFlashDecks } from "@/lib/content/load";

export const metadata = { title: "Flashcards · Exam room · Orbit Orders HQ" };

export default function CardsPage() {
  const deck = loadFlashDecks()[0];
  if (!deck) notFound();
  return <Flashcards deck={deck} />;
}
