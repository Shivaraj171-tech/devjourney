import Link from "next/link";
import HQ, { type SeasonSummary, type SideFloorSummary } from "@/components/HQ";
import PythonPrefetch from "@/components/PythonPrefetch";
import { loadSeasons, loadSkillsCheck, loadWarmups, sideFloorSeasons, sideQuestSeasons, storySeasons } from "@/lib/content/load";
import type { Season } from "@/lib/content/types";
import type { BountyCard } from "@/lib/game/bounty";
import { BASE_XP } from "@/lib/game/rules";
import { profileContent } from "@/lib/content/profileContent";
import { bridgeFloor, floorGateText, floorOpeners, sideFloorGates } from "@/lib/content/order";

// Only send what the office map needs to the browser (no code, no tests).
function summary(s: Season): SeasonSummary {
  return {
    id: s.id,
    title: s.title,
    intro: s.intro,
    chain: s.chain,
    final: s.final,
    tickets: s.tickets.map((t) => ({
      id: t.id,
      number: t.number,
      title: t.title,
      type: t.type,
      newConcept: t.newConcept,
      estimatedMinutes: t.estimatedMinutes,
      hasQuiz: t.questions.length > 0,
      questionCount: t.questions.length,
      seasonId: t.seasonId,
      timeLimitMinutes: t.incident?.timeLimitMinutes,
    })),
  };
}

export default function Home() {
  // The floors are the story (side quests such as the Bug Bounty board are shown apart).
  const story = storySeasons();
  const seasons: SeasonSummary[] = story.map(summary);
  // Side floors (the Robotics Lab, the Manipulators modules): their own board, opened as a
  // whole by a ticket: a story ticket, or another side floor's (modules open in sequence),
  // or any one of several (season.yaml `requires_any`).
  const all = loadSeasons();
  const floorName = (id: string) => {
    const s = all.find((x) => x.id === id);
    return s ? (s.shortTitle ?? s.title) : id;
  };
  const sideFloors: SideFloorSummary[] = sideFloorSeasons().flatMap((s) => {
    // A floor open from the start (`opens: start`, the Python bridge) has no gate line.
    const gates = sideFloorGates(all, all.findIndex((x) => x.id === s.id));
    if (gates.length === 0 && !s.opensAtStart) return [];
    return [{ ...summary(s), requires: floorOpeners(s), gateText: floorGateText(gates, floorName), icon: s.icon ?? "", label: s.shortTitle ?? s.title, ...(s.anyOrder ? { anyOrder: true } : {}) }];
  });
  const bounties: BountyCard[] = sideQuestSeasons().flatMap((s) =>
    s.tickets.map((t) => {
      const req = t.bounty?.requires;
      const reqSeason = req ? all.find((x) => x.tickets.some((y) => y.id === req.id)) : undefined;
      const reqTicket = reqSeason?.tickets.find((y) => y.id === req?.id);
      return {
        id: t.id,
        number: t.number,
        title: t.title,
        xp: BASE_XP[t.level],
        estimatedMinutes: t.estimatedMinutes,
        bugKind: t.bounty?.bugKind ?? t.newConcept,
        requires: req && reqSeason && reqTicket ? { id: req.id, title: req.title, number: reqTicket.number, seasonTitle: reqSeason.title } : null,
      };
    }),
  );
  return (
    <>
      {/* New learners start with Level 1 in the five-step shape. One short line on phones, so the
          first screen still holds the primary action (e2e/ui-redesign.spec.ts). */}
      <div className="mx-auto max-w-6xl px-4 pt-3 sm:pt-10">
        <Link href="/prototype/" data-testid="start-level1" className="block rounded-lg border border-signal px-3 py-2 hover:bg-white/5 sm:p-4">
          <span className="hidden text-xs font-semibold uppercase tracking-wide text-slate-400 sm:block">New here? Start here</span>
          <span className="block font-display text-base font-bold text-ink sm:mt-1 sm:text-xl">
            <span className="sm:hidden">New here? </span>Level 1: Robot thinking
          </span>
          <span className="mt-1 hidden text-sm text-slate-300 sm:block">Move the arm, guess, see the maths, then write the code. Three lessons, about 30 minutes each.</span>
        </Link>
      </div>
      <HQ seasons={seasons} sideFloors={sideFloors} bridge={bridgeFloor(all) ? { id: bridgeFloor(all)!.id, tickets: bridgeFloor(all)!.tickets.length } : null} bounties={bounties} warmups={loadWarmups()} hasSkillsCheck={loadSkillsCheck() !== null} profileContent={profileContent()} />
      <PythonPrefetch />
    </>
  );
}
