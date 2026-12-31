export default function SummaryCards({ summary, activeFilter, onSelectFilter }) {
  const cards = [
    { key: "all", label: "Total Parsed", value: summary.total },
    { key: "valid", label: "Valid", value: summary.valid },
    { key: "invalid", label: "Invalid", value: summary.invalid },
    { key: "company", label: "Companies", value: summary.companies },
    { key: "llp", label: "LLPs", value: summary.llps },
    { key: "duplicate", label: "Duplicates", value: summary.duplicates },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {cards.map((card) => {
        const isActive = activeFilter === card.key;
        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelectFilter(card.key)}
            className={`rounded-xl border p-3.5 text-left transition ${
              isActive
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-900 hover:border-slate-300"
            }`}
          >
            <div className={`text-xs font-medium ${isActive ? "text-slate-300" : "text-slate-500"}`}>
              {card.label}
            </div>
            <div className="mt-1 text-2xl font-semibold tabular-nums">{card.value}</div>
          </button>
        );
      })}
    </div>
  );
}
