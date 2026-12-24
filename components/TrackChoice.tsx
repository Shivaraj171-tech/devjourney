"use client";
// Pick a learning track (lib/game/tracks.ts): a radio group (one Tab stop, arrow keys move
// the choice, components/radioGroup.ts).
// Used by the first-visit dialog and by Settings.
import { onRadioGroupKeyDown, radioTabIndex } from "./radioGroup";
import { TRACK_LABEL, TRACKS, trackBlurb, type Track } from "@/lib/game/tracks";

const NAME: Record<Track, string> = { python: "Python for robot arms", robotics: "Robot arms and their maths", mix: TRACK_LABEL.mix };

type Props = {
  value: Track;
  onChange: (track: Track) => void;
  /** id of the element that names the group. */
  labelledBy: string;
  /** Tickets in the Python bridge into robotics on this build (0: none). */
  bridgeTickets: number;
  testId?: string;
};

export default function TrackChoice({ value, onChange, labelledBy, bridgeTickets, testId = "track-choice" }: Props) {
  const checked = TRACKS.indexOf(value);
  return (
    <div data-testid={testId}>
      <div role="radiogroup" aria-labelledby={labelledBy} onKeyDown={onRadioGroupKeyDown} className="grid gap-2">
        {TRACKS.map((t, i) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={value === t}
            tabIndex={radioTabIndex(i, checked)}
            data-testid={`track-${t}`}
            onClick={() => onChange(t)}
            className={`flex min-h-11 items-start gap-3 rounded-lg border px-3 py-2.5 text-left ${
              value === t ? "border-signal bg-signal/15" : "border-slate-600 hover:bg-slate-800"
            }`}
          >
            <span aria-hidden className={`mt-1 grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 ${value === t ? "border-signal" : "border-slate-400"}`}>
              {value === t && <span className="h-2 w-2 rounded-full bg-signal" />}
            </span>
            <span className="min-w-0">
              <span className="block font-semibold text-ink">{NAME[t]}</span>
              <span className="block text-sm text-slate-300">{trackBlurb(t, bridgeTickets)}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
