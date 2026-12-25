// Every live figure, by module. A lesson step shows one with `figure: <id>` in lesson.yaml, and
// the notes page of the module (/notes/<module>/) shows them all. To add one: write it in the
// module's file here, list it at the bottom of that file, and name it in a lesson step.
import type { Figure } from "./kit.ts";
import { M1 } from "./m1.ts";
import { M2 } from "./m2.ts";
import { M3 } from "./m3.ts";
import { M4 } from "./m4.ts";
import { M5 } from "./m5.ts";
import { M6 } from "./m6.ts";
import { M7 } from "./m7.ts";
import { M8 } from "./m8.ts";
import { M9 } from "./m9.ts";
import { M10 } from "./m10.ts";
import { M11 } from "./m11.ts";
import { M12 } from "./m12.ts";
import { M13 } from "./m13.ts";
import { M14 } from "./m14.ts";
import { M15 } from "./m15.ts";
import { MATHS } from "./maths.ts";

export const FIGURES_BY_MODULE: Record<string, Figure[]> = { m1: M1, m2: M2, m3: M3, m4: M4, m5: M5, m6: M6, m7: M7, m8: M8, m9: M9, m10: M10, m11: M11, m12: M12, m13: M13, m14: M14, m15: M15 };
/** MATHS belongs to the floor before Module 1, which has lessons but no notes page. */
export const FIGURES: Map<string, Figure> = new Map([...MATHS, ...Object.values(FIGURES_BY_MODULE).flat()].map((f) => [f.id, f]));
