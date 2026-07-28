interface TooltipEntry {
  color?: string;
  name?: string;
  value?: number | string;
}

interface Props {
  active?: boolean;
  label?: string | number;
  payload?: TooltipEntry[];
  labelFormatter?: (label: string | number) => string;
  valueFormatter?: (value: number | string, name?: string) => string;
}

/** Custom Recharts tooltip — always-dark chip (independent of page theme) with monospace
 * values, matching the floating-tooltip convention in Linear/Stripe-style dashboards. */
export function ChartTooltip({ active, label, payload, labelFormatter, valueFormatter }: Props) {
  if (!active || !payload || payload.length === 0) return null;

  const displayLabel = label != null ? (labelFormatter ? labelFormatter(label) : String(label)) : null;

  return (
    <div className="tw:min-w-[130px] tw:rounded-md tw:border tw:border-zinc-800 tw:bg-zinc-900 tw:px-3 tw:py-2 tw:shadow-lg">
      {displayLabel && (
        <div className="tw:mb-1 tw:text-[11px] tw:font-semibold tw:text-zinc-100">{displayLabel}</div>
      )}
      <div className="tw:flex tw:flex-col tw:gap-1">
        {payload.map((entry, i) => (
          <div key={i} className="tw:flex tw:items-center tw:gap-1.5">
            {entry.color && (
              <span
                className="tw:h-1.5 tw:w-1.5 tw:shrink-0 tw:rounded-full"
                style={{ backgroundColor: entry.color }}
              />
            )}
            {entry.name && <span className="tw:text-[11px] tw:text-zinc-400">{entry.name}</span>}
            <span className="tw:ml-auto tw:font-mono tw:text-[11px] tw:font-semibold tw:text-zinc-100">
              {entry.value != null
                ? valueFormatter
                  ? valueFormatter(entry.value, entry.name)
                  : entry.value
                : "—"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
