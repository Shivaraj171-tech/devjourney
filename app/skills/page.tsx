import SkillTree, { type Skill } from "@/components/SkillTree";
import { ROAD } from "@/lib/arms/road";
import { sideFloorSeasons, storySeasons } from "@/lib/content/load";

export const metadata = { title: "Skills · Orbit Orders HQ" };

export default function SkillsPage() {
  // The final exam teaches no new concept (it's an exam), so it has no skills here.
  // Side quests (the Bug Bounty board) revisit concepts taught on the floors, so they add none either.
  const skills: Skill[] = storySeasons().filter((s) => !s.final).flatMap((s) =>
    s.tickets.map((t) => ({
      ticketId: t.id,
      ticketTitle: t.title,
      seasonTitle: s.title,
      concept: t.newConcept,
      track: t.track,
      lesson: t.concept,
    })),
  );
  // The robot arms road, floor by floor. The lessons are long, so these link to the ticket only.
  const byId = new Map(sideFloorSeasons().map((s) => [s.id, s]));
  const arms: Skill[] = ROAD.flatMap((stop) =>
    stop.floor && stop.id !== "exam"
      ? (byId.get(stop.floor)?.tickets ?? []).map((t) => ({ ticketId: t.id, ticketTitle: t.title, seasonTitle: stop.subject, concept: t.newConcept, track: t.track, lesson: null }))
      : [],
  );
  return <SkillTree skills={skills} arms={arms} />;
}
