import { useState } from "react";
import { ChevronDown, ChevronRight, CheckCircle2, AlertCircle } from "lucide-react";
import SegmentBreakdown from "./SegmentBreakdown";

export default function ResultsTable({ items }) {
  const [expandedId, setExpandedId] = useState(null);

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        No records match the current filter.
      </div>
    );
  }

  const toggleRow = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-3">
      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {items.map((item) => {
          const isOpen = expandedId === item.id;
          return (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
            >
              <button
                type="button"
                onClick={() => toggleRow(item.id)}
                className="flex w-full items-start justify-between gap-2 text-left"
              >
                <div>
                  <div className="font-mono text-sm font-semibold text-slate-900">
                    {item.normalized || item.input}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${
                        item.isValid
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {item.isValid ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
                      {item.isValid ? "Valid" : "Invalid"}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-700">
                      {item.entityType}
                    </span>
                    {item.isDuplicate && (
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-amber-800">
                        Duplicate
                      </span>
                    )}
                  </div>
                </div>
                {isOpen ? <ChevronDown className="h-4 w-4 text-slate-400" /> : <ChevronRight className="h-4 w-4 text-slate-400" />}
              </button>

              <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-600">
                <div><span className="text-slate-400">Listing:</span> {item.listingStatus}</div>
                <div><span className="text-slate-400">Year:</span> {item.incorporationYear}</div>
                <div className="col-span-2"><span className="text-slate-400">State:</span> {item.stateName}</div>
                <div className="col-span-2"><span className="text-slate-400">Type:</span> {item.companyTypeName}</div>
              </div>

              {isOpen && (
                <div className="mt-3 border-t border-slate-100 pt-3">
                  <SegmentBreakdown item={item} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
            <tr>
              <th className="w-8 px-3 py-3"></th>
              <th className="px-3 py-3">Identifier</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">Entity</th>
              <th className="px-3 py-3">Listing</th>
              <th className="px-3 py-3">State</th>
              <th className="px-3 py-3">Year</th>
              <th className="px-3 py-3">Type</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => {
              const isOpen = expandedId === item.id;
              return (
                <>
                  <tr
                    key={item.id}
                    onClick={() => toggleRow(item.id)}
                    className="cursor-pointer transition hover:bg-slate-50/80"
                  >
                    <td className="px-3 py-3 text-slate-400">
                      {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </td>
                    <td className="px-3 py-3 font-mono text-xs font-semibold text-slate-900">
                      <div>{item.normalized || item.input}</div>
                      {item.isDuplicate && (
                        <span className="mt-0.5 inline-block rounded bg-amber-50 px-1.5 py-0.5 font-sans text-[10px] font-medium text-amber-800">
                          Duplicate
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          item.isValid
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {item.isValid ? "Valid" : "Invalid"}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-slate-700">{item.entityType}</td>
                    <td className="px-3 py-3 text-slate-600">{item.listingStatus}</td>
                    <td className="px-3 py-3 text-slate-600">{item.stateName}</td>
                    <td className="px-3 py-3 tabular-nums text-slate-600">{item.incorporationYear}</td>
                    <td className="px-3 py-3 text-slate-700">{item.companyTypeName}</td>
                  </tr>
                  {isOpen && (
                    <tr key={`${item.id}-detail`} className="bg-slate-50/60">
                      <td colSpan={8} className="px-6 py-4">
                        <SegmentBreakdown item={item} />
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
