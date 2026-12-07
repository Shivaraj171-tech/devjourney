import { notFound } from "next/navigation";
import Derivations from "@/components/Derivations";
import { loadDerivations } from "@/lib/content/load";

export const metadata = { title: "Write it out · Exam room · Orbit Orders HQ" };

export default function DerivePage() {
  const sheet = loadDerivations()[0];
  if (!sheet) notFound();
  return <Derivations sheet={sheet} />;
}
