"use client";
// One Python worker for the life of a component, with its loading state and a way to try again.
import { useCallback, useEffect, useRef, useState } from "react";
import { PythonRunner, type LoadProgress } from "./client";
import type { RunResult } from "./types";

export type PythonState = "loading" | "ready" | "failed";

export function usePython() {
  const runnerRef = useRef<PythonRunner | null>(null);
  const [state, setState] = useState<PythonState>("loading");
  const [progress, setProgress] = useState<LoadProgress | null>(null);

  useEffect(() => {
    const runner = new PythonRunner();
    runner.onProgress = setProgress;
    runnerRef.current = runner;
    runner.warmUp().then(
      () => setState("ready"),
      () => setState("failed"),
    );
    return () => runner.dispose();
  }, []);

  const retry = useCallback(() => {
    setState("loading");
    setProgress(null);
    runnerRef.current?.warmUp().then(
      () => setState("ready"),
      () => setState("failed"),
    );
  }, []);

  const run = useCallback(
    async (files: Record<string, string>, tests: Record<string, string>): Promise<RunResult | null> => {
      const runner = runnerRef.current;
      if (!runner) return null;
      const result = await runner.run(files, tests);
      if (result.error) retry(); // the worker was stopped (an endless loop): start a fresh one
      return result;
    },
    [retry],
  );

  return { state, progress, retry, run };
}
