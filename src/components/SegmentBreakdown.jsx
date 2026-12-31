export default function SegmentBreakdown({ item }) {
  if (!item.segments || item.segments.length === 0) {
    return (
      <div className="text-xs text-rose-700">
        Could not split into segments due to format mismatch.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {item.segments.map((seg, idx) => (
          <div
            key={`${seg.label}-${idx}`}
            className={`min-w-[84px] rounded-lg border px-3 py-2 ${
              seg.valid
                ? "border-emerald-200 bg-emerald-50/60 text-emerald-950"
                : "border-rose-300 bg-rose-50 text-rose-900"
            }`}
          >
            <div className="text-[10px] font-semibold tracking-wider uppercase opacity-75">
              {seg.label}
            </div>
            <div className="mt-0.5 font-mono text-sm font-semibold">{seg.value}</div>
          </div>
        ))}
      </div>

      {item.warnings?.length > 0 && (
        <ul className="space-y-1 text-xs text-amber-800">
          {item.warnings.map((w, i) => (
            <li key={i}>Note: {w}</li>
          ))}
        </ul>
      )}

      {item.errors?.length > 0 && (
        <ul className="space-y-1 text-xs text-rose-700">
          {item.errors.map((err, i) => (
            <li key={i}>Error: {err}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
