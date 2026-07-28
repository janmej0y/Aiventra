import { COMPLAINT_STATUS_LABELS, type ComplaintStatus } from "../../types/enums";

// Sharp, low-saturation rectangular tags matching SeverityChip's system.
const STATUS_CLASSES: Record<ComplaintStatus, string> = {
  draft:
    "tw:bg-slate-50 tw:text-slate-600 tw:border-slate-200 tw:dark:bg-zinc-800/60 tw:dark:text-zinc-400 tw:dark:border-zinc-700",
  pending_triage:
    "tw:bg-amber-50 tw:text-amber-700 tw:border-amber-200 tw:dark:bg-amber-950/40 tw:dark:text-amber-400 tw:dark:border-amber-900",
  pending_information:
    "tw:bg-amber-50 tw:text-amber-700 tw:border-amber-200 tw:dark:bg-amber-950/40 tw:dark:text-amber-400 tw:dark:border-amber-900",
  under_investigation:
    "tw:bg-blue-50 tw:text-blue-700 tw:border-blue-200 tw:dark:bg-blue-950/40 tw:dark:text-blue-400 tw:dark:border-blue-900",
  pending_capa:
    "tw:bg-blue-50 tw:text-blue-700 tw:border-blue-200 tw:dark:bg-blue-950/40 tw:dark:text-blue-400 tw:dark:border-blue-900",
  closed:
    "tw:bg-emerald-50 tw:text-emerald-700 tw:border-emerald-200 tw:dark:bg-emerald-950/40 tw:dark:text-emerald-400 tw:dark:border-emerald-900",
  reopened:
    "tw:bg-red-50 tw:text-red-700 tw:border-red-200 tw:dark:bg-red-950/40 tw:dark:text-red-400 tw:dark:border-red-900",
};

export function StatusChip({ status }: { status: ComplaintStatus }) {
  return (
    <span
      className={`tw:inline-flex tw:items-center tw:rounded tw:border tw:px-2 tw:py-0.5 tw:text-[11px] tw:font-medium ${STATUS_CLASSES[status]}`}
    >
      {COMPLAINT_STATUS_LABELS[status]}
    </span>
  );
}
