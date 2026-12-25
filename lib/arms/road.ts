// The robot arms road (/robot-arms/): every stop from "never moved an arm" to a full pick
// and place, in one order. Copy only; the page adds the tickets and the times from content/.
// Pure, unit-tested in lib/__tests__/arms.test.ts.

export type ToyId = "turn" | "hand" | "speed" | "reach" | "time" | "weight" | "spring" | "grip" | "dodge" | "look" | "override" | "ask" | "sort" | "near" | "spare";

export type StopCopy = {
  id: string;
  /** A side floor's id, or null for Level 1 (lessons in content/prototypes). */
  floor: string | null;
  /** The stop in plain words. */
  title: string;
  /** Its name in the course, for people who know the field. */
  subject: string;
  /** Finishes "After this you can...". */
  can: string;
  /** What to know first, only where it helps to say. */
  needs?: string;
  optional?: boolean;
  toy?: ToyId;
};

export const ROAD: StopCopy[] = [
  {
    id: "level1",
    floor: null,
    title: "Move an arm with your own hands",
    subject: "Level 1: Robot thinking",
    can: "say where a two-joint arm's hand is, send it to a point, and draw a straight line with it.",
    needs: "No robotics needed. The first code task only asks you to change one number.",
  },
  {
    id: "python",
    floor: "s39",
    title: "The Python that robots use",
    subject: "Python for Robotics",
    can: "read and fix the loops, lists and small functions in every later stop.",
    needs: "Skip it if lists, loops and functions are easy for you.",
    optional: true,
  },
  {
    id: "maths",
    floor: "s38",
    title: "The maths that arms run on",
    subject: "Maths for robot arms",
    can: "use sine and cosine, arrows, small matrices and slopes, the sums inside every module.",
    needs: "School maths is enough. Skip it if dot products and derivatives are easy for you.",
    optional: true,
  },
  {
    id: "m1",
    floor: "s41",
    title: "Say which way a thing is facing",
    subject: "Module 1: Rigid-body motion",
    can: "describe where a box is and how it is turned, in 3D, with one matrix.",
    toy: "turn",
  },
  {
    id: "m2",
    floor: "s42",
    title: "From joint angles to the hand",
    subject: "Module 2: Forward kinematics",
    can: "work out where the hand of a real six-joint arm is from its joint angles.",
    toy: "hand",
  },
  {
    id: "m3",
    floor: "s43",
    title: "How fast can the hand move?",
    subject: "Module 3: Velocity kinematics",
    can: "turn joint speeds into hand speed, and spot the poses where an arm gets stuck.",
    toy: "speed",
  },
  {
    id: "m4",
    floor: "s44",
    title: "Reach for a point",
    subject: "Module 4: Inverse kinematics",
    can: "find the joint angles that put the hand on a box, or say that it's out of reach.",
    toy: "reach",
  },
  {
    id: "m5",
    floor: "s45",
    title: "Move smoothly, and on time",
    subject: "Module 5: Trajectories",
    can: "plan a move that starts and stops gently and never asks a motor for too much.",
    toy: "time",
  },
  {
    id: "m6",
    floor: "s46",
    title: "What the motors have to carry",
    subject: "Module 6: Dynamics",
    can: "work out each motor's torque, and simulate an arm with code you wrote yourself.",
    toy: "weight",
  },
  {
    id: "m7",
    floor: "s47",
    title: "Hold steady, press gently",
    subject: "Module 7: Control",
    can: "tune an arm so that it goes where you say, without shaking, and touches things softly.",
    toy: "spring",
  },
  {
    id: "m8",
    floor: "s48",
    title: "Pick it up and don't drop it",
    subject: "Module 8: Grasping",
    can: "choose where to hold a box and how hard, then run a whole pick and place.",
    toy: "grip",
  },
  {
    id: "m9",
    floor: "s51",
    title: "Get past what's in the way",
    subject: "Module 9: Moving around obstacles",
    can: "find a way between two posts, and check it the way the arm will really drive it.",
    toy: "dodge",
  },
  {
    id: "m10",
    floor: "s52",
    title: "Let the arm see",
    subject: "Module 10: Cameras",
    can: "turn a pixel into a place for the gripper, find out where the camera sits, and steer by the picture.",
    toy: "look",
  },
  {
    id: "m11",
    floor: "s53",
    title: "Meet the real thing",
    subject: "Module 11: To a real robot",
    can: "read a robot file, talk to an arm in ROS's messages, and make a first run that is slow and checked.",
    toy: "override",
  },
  {
    id: "m12",
    floor: "s54",
    title: "Show it, and it learns",
    subject: "Module 12: Learning from people",
    can: "turn a recording into a copy that drives, find out why it goes wrong, and say honestly how good it is.",
    toy: "ask",
  },
  {
    id: "m13",
    floor: "s55",
    title: "See how far, not just what",
    subject: "Module 13: Seeing in depth",
    can: "turn a depth picture into points, find the table in them, sort the rest into things, and find a part whichever way it lies.",
    toy: "sort",
  },
  {
    id: "m14",
    floor: "s56",
    title: "Work next to a person",
    subject: "Module 14: Next to people",
    can: "make a trembling sensor calm, blend two of them, notice a touch, and work out how fast an arm may be when somebody is near.",
    toy: "near",
  },
  {
    id: "m15",
    floor: "s57",
    title: "Move the elbow, not the hand",
    subject: "Module 15: A joint to spare",
    can: "use a spare joint: keep an arm away from its stops and from a post, serve two tasks in order, and bring it home after every lap.",
    toy: "spare",
  },
  {
    id: "exam",
    floor: "s49",
    title: "Solve it on paper",
    subject: "Exam practice",
    can: "work through exam-style problems by hand, one checked step at a time.",
    optional: true,
  },
];

export type StopProgress = { done: number; total: number };

/**
 * Where "Carry on" goes: the furthest stop with something done if it has work left, else the
 * next unfinished one after it, else the first unfinished one. -1 once everything is done.
 * So a learner who skips ahead isn't sent back to a stop they passed on purpose.
 */
export function currentStop(stops: StopProgress[]): number {
  const left = (s: StopProgress) => s.done < s.total;
  const furthest = stops.findLastIndex((s) => s.done > 0);
  const ahead = stops.findIndex((s, i) => i >= Math.max(0, furthest) && left(s));
  return ahead >= 0 ? ahead : stops.findIndex(left);
}

/** "about 4 hours", "about 40 minutes". */
export function aboutTime(minutes: number): string {
  if (minutes < 60) return `about ${minutes} minutes`;
  const h = Math.round(minutes / 60);
  return `about ${h} ${h === 1 ? "hour" : "hours"}`;
}
