/** Inline confidence badge shown beside a field once the AI has auto-filled it. */
export function AIFieldTag({ confidence }: { confidence: number }) {
  const pct = Math.round(confidence * 100);
  return (
    <span className="tw:rounded tw:bg-blue-50 tw:px-1.5 tw:py-0.5 tw:font-mono tw:text-[10px] tw:font-medium tw:text-blue-600 tw:dark:bg-blue-950/40 tw:dark:text-blue-400">
      Extracted • {pct}% confidence
    </span>
  );
}
