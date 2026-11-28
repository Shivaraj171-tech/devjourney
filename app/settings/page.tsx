import Settings from "@/components/Settings";
import { loadSeasons, sideFloorSeasons } from "@/lib/content/load";
import { BRIDGE_FLOOR_ID } from "@/lib/game/tracks";

export const metadata = { title: "Settings & backup · Orbit Orders HQ" };

export default function SettingsPage() {
  // Only ids reach the browser: a class report counts merged tickets per season.
  const seasons = loadSeasons().map((s) => ({ id: s.id, ticketIds: s.tickets.map((t) => t.id) }));
  return <Settings seasons={seasons} bridge={sideFloorSeasons().some((s) => s.id === BRIDGE_FLOOR_ID)} />;
}
