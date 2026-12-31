import { useMemo, useState } from "react";
import { Download, Play, Trash2, ShieldCheck } from "lucide-react";
import { parseBatch } from "./utils/cinParser";
import SummaryCards from "./components/SummaryCards";
import ResultsTable from "./components/ResultsTable";

const SAMPLE_BATCH = [
  "L17110MH1973PLC019786",
  "AAA-1234",
  "U72200AP2020PTC114567",
  "l17110mh1973plc019786",
  "U72200XX2030PTC11456",
  "AAA1234",
].join("\n");

export default function App() {
  const [rawText, setRawText] = useState(SAMPLE_BATCH);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const { items, summary } = useMemo(() => parseBatch(rawText), [rawText]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "valid" && item.isValid) ||
        (filter === "invalid" && !item.isValid) ||
        (filter === "company" && item.entityType === "Company") ||
        (filter === "llp" && item.entityType === "LLP") ||
        (filter === "duplicate" && item.isDuplicate);

      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.normalized.toLowerCase().includes(q) ||
        item.stateName.toLowerCase().includes(q) ||
        item.companyTypeName.toLowerCase().includes(q);

      return matchesFilter && matchesSearch;
    });
  }, [items, filter, search]);

  const exportCsv = () => {
    const headers = [
      "Line",
      "Input",
      "Normalized",
      "Status",
      "Entity",
      "Listing",
      "State",
      "Year",
      "Type",
      "Duplicate",
      "Errors",
    ];
    const rows = items.map((i) => [
      i.lineNumber,
      i.input,
      i.normalized,
      i.isValid ? "Valid" : "Invalid",
      i.entityType,
      i.listingStatus,
      i.stateName,
      i.incorporationYear,
      i.companyTypeName,
      i.isDuplicate ? "Yes" : "No",
      (i.errors || []).join(" | "),
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cin-llpin-check-results.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight sm:text-lg">
                CIN &amp; LLPIN Checker
              </h1>
              <p className="text-xs text-slate-500">
                Instant format validation &amp; MCA code breakdown for FileSure workflows
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={exportCsv}
            disabled={items.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="cin-input" className="text-sm font-medium text-slate-800">
              Paste CINs and LLPINs (one per line)
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRawText(SAMPLE_BATCH)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Play className="h-3 w-3" />
                Load Sample
              </button>
              <button
                type="button"
                onClick={() => setRawText("")}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <Trash2 className="h-3 w-3" />
                Clear
              </button>
            </div>
          </div>

          <textarea
            id="cin-input"
            rows={5}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={"L17110MH1973PLC019786\nAAA-1234\nU72200AP2020PTC114567"}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/60 p-3 font-mono text-sm text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none"
          />
        </section>

        {items.length > 0 ? (
          <>
            <SummaryCards summary={summary} activeFilter={filter} onSelectFilter={setFilter} />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-xs text-slate-500">
                Showing <span className="font-semibold text-slate-800">{filteredItems.length}</span> of{" "}
                <span className="font-semibold text-slate-800">{items.length}</span> records. Click any row to inspect segments.
              </div>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by code, state, or type..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-slate-400 focus:outline-none sm:w-64"
              />
            </div>

            <ResultsTable items={filteredItems} />
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            Paste one or more CINs or LLPINs above to validate them immediately.
          </div>
        )}
      </main>
    </div>
  );
}
