import { SEVERITY_LABELS, type Severity } from "../../types/enums";

// Sharp, low-saturation rectangular tags — enterprise-table style, not soft filled pills.
const SEVERITY_CLASSES: Record<Severity, string> = {
  critical:
    "tw:bg-red-50 tw:text-red-700 tw:border-red-200 tw:dark:bg-red-950/40 tw:dark:text-red-400 tw:dark:border-red-900",
  major:
    "tw:bg-amber-50 tw:text-amber-700 tw:border-amber-200 tw:dark:bg-amber-950/40 tw:dark:text-amber-400 tw:dark:border-amber-900",
  minor:
    "tw:bg-blue-50 tw:text-blue-700 tw:border-blue-200 tw:dark:bg-blue-950/40 tw:dark:text-blue-400 tw:dark:border-blue-900",
};

export function SeverityChip({ severity }: { severity: Severity | null | undefined }) {
  if (!severity) {
    return (
      <span className="tw:inline-flex tw:items-center tw:rounded tw:border tw:border-dashed tw:border-slate-300 tw:px-2 tw:py-0.5 tw:text-[11px] tw:font-medium tw:text-slate-500 tw:dark:border-zinc-700 tw:dark:text-zinc-400">
        Unclassified
      </span>
    );
  }

  return (
    <span
      className={`tw:inline-flex tw:items-center tw:rounded tw:border tw:px-2 tw:py-0.5 tw:text-[11px] tw:font-medium ${SEVERITY_CLASSES[severity]}`}
    >
      {SEVERITY_LABELS[severity]}
    </span>
  );
}
