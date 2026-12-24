"use client";
// Reads, in the browser, how far this learner is in each Level 1 lesson (their saved sessions).
import { useSyncExternalStore } from "react";
import { lessonStatus, parseSession, storageKey, type LessonStatus } from "@/lib/prototype/session";

function read(id: string): LessonStatus {
  try {
    return lessonStatus(parseSession(localStorage.getItem(storageKey(id))));
  } catch {
    return "new";
  }
}

const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};

/** Status per lesson id, in order; all "new" on the server and in the first render. */
export function useLevel1Status(ids: string[]): LessonStatus[] {
  const joined = ids.join(",");
  const snap = useSyncExternalStore(
    subscribe,
    () => joined.split(",").map(read).join(","),
    () => joined.split(",").map(() => "new").join(","),
  );
  return snap.split(",") as LessonStatus[];
}
