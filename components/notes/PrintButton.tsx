"use client";
import { useEffect } from "react";

/** Prints the page. Browsers leave out dark backgrounds, so any print (Ctrl+P too) uses the light theme. */
export default function PrintButton() {
  useEffect(() => {
    const root = document.documentElement;
    let before: string | null = null;
    const start = () => {
      before = root.getAttribute("data-theme");
      root.setAttribute("data-theme", "light");
    };
    const end = () => {
      if (before === null) root.removeAttribute("data-theme");
      else root.setAttribute("data-theme", before);
    };
    window.addEventListener("beforeprint", start);
    window.addEventListener("afterprint", end);
    return () => {
      window.removeEventListener("beforeprint", start);
      window.removeEventListener("afterprint", end);
    };
  }, []);
  return (
    <button type="button" onClick={() => window.print()} className="rounded-md border border-rule px-3 py-2 text-sm font-semibold text-ink hover:bg-slate-800 print:hidden">
      Print or save as PDF
    </button>
  );
}
