import { mistakeUrl } from "@/lib/repo";

/** A quiet line at the end of a lesson or a notes page. */
export default function ReportMistake({ page }: { page: string }) {
  return (
    <p className="text-sm text-slate-300 print:hidden">
      Something wrong here?{" "}
      <a href={mistakeUrl(page)} target="_blank" rel="noreferrer" data-testid="report-mistake" className="text-ink underline underline-offset-4">
        Report a mistake
      </a>{" "}
      (opens GitHub, needs a free account).
    </p>
  );
}
