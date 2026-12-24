"use client";

export default function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="rounded-md border border-rule px-3 py-2 text-sm font-semibold text-ink hover:bg-slate-800 print:hidden">
      Print or save as PDF
    </button>
  );
}
