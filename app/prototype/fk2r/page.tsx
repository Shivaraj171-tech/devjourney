import Fk2rLesson from "@/components/prototype/Fk2rLesson";
import { loadPrototype } from "@/lib/prototype/load";

// Phase 0 prototype: not linked from the course. Testers get the link directly.
export const metadata = { title: "Prototype: Where is Grabby's hand?", robots: { index: false } };

export default function Fk2rPrototypePage() {
  return <Fk2rLesson lesson={loadPrototype("fk2r")} />;
}
