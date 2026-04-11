"use client";

import { useState, useMemo } from "react";
import { JobResults, Supplement, EstimateSection } from "@/types/job";
import {
  calculateEstimate,
  getLinesBySection,
  ESTIMATE_SECTIONS,
  isOPEligible,
  formatCurrency,
} from "@/lib/estimateCalculator";
import { checkScopeEstimateGaps } from "@/lib/gapChecker";

interface Props {
  results: JobResults;
  supplements: Supplement[];
  jobId: string;
  onSupplementStatusChange: () => void;
  onLinesChange?: (lines: JobResults["estimateLines"]) => void;
}

export default function CostEstimate({
  results,
  supplements,
  jobId,
  onSupplementStatusChange,
  onLinesChange,
}: Props) {
  const [editingCell, setEditingCell] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [includeContingency, setIncludeContingency] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(["Mitigation"])
  );

  const estimate = calculateEstimate(
    results.estimateLines,
    results.overheadProfit,
    supplements,
    includeContingency
  );

  const gaps = useMemo(
    () => checkScopeEstimateGaps(results.scopeItems || [], results.estimateLines || []),
    [results.scopeItems, results.estimateLines]
  );

  function toggleSection(section: string) {
    const next = new Set(expandedSections);
    if (next.has(section)) next.delete(section);
    else next.add(section);
    setExpandedSections(next);
  }

  async function updateSupplementStatus(
    supplementId: string,
    status: "approved" | "denied"
  ) {
    await fetch("/api/supplement", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId, supplementId, status }),
    });
    onSupplementStatusChange();
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card text-center">
          <div className="text-sm font-medium text-gray-500">Mitigation</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {formatCurrency(estimate.mitigationTotal)}
          </div>
        </div>
        <div className="card text-center">
          <div className="text-sm font-medium text-gray-500">
            Reconstruction
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {formatCurrency(estimate.reconstructionTotal)}
          </div>
        </div>
        <div className="card text-center">
          <div className="text-sm font-medium text-gray-500">O&P (20%)</div>
          <div className="text-2xl font-bold text-kustom-red mt-1">
            {formatCurrency(estimate.opTotal)}
          </div>
          <div className="text-xs text-gray-400 mt-0.5">
            On eligible sections only
          </div>
        </div>
        <div className="card text-center bg-kustom-gray text-white">
          <div className="text-sm font-medium text-gray-300">Grand Total</div>
          <div className="text-2xl font-bold mt-1">
            {formatCurrency(estimate.grandTotal)}
          </div>
          {includeContingency && (
            <div className="text-xs text-gray-400 mt-0.5">
              Includes 10% contingency
            </div>
          )}
        </div>
      </div>

      {/* Interactive Hint */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2.5 flex items-center gap-3 text-sm">
        <svg className="w-5 h-5 text-blue-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
        </svg>
        <span className="text-blue-800">
          <span className="font-semibold">Tip:</span> Click any unit cost to edit it. Expand sections to see line items. Toggle contingency below.
        </span>
      </div>

      {/* Gap Checker Warnings */}
      {gaps.length > 0 && (
        <div className="card border-yellow-300 bg-yellow-50">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            <div>
              <h3 className="font-semibold text-yellow-800 text-sm">
                Scope / Estimate Gap Check — {gaps.length} item{gaps.length > 1 ? "s" : ""} to review
              </h3>
              <ul className="mt-2 space-y-1">
                {gaps.slice(0, 5).map((gap, i) => (
                  <li key={i} className="text-xs text-yellow-700">
                    <span className="font-medium">{gap.room}</span> ({gap.trade}): {gap.description}
                  </li>
                ))}
                {gaps.length > 5 && (
                  <li className="text-xs text-yellow-600 italic">
                    + {gaps.length - 5} more items
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Section Breakdown */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">Line Item Detail</h3>
          <button
            onClick={() =>
              setExpandedSections(
                expandedSections.size === ESTIMATE_SECTIONS.length
                  ? new Set()
                  : new Set(ESTIMATE_SECTIONS)
              )
            }
            className="text-sm text-kustom-red hover:text-kustom-red-dark font-medium"
          >
            {expandedSections.size === ESTIMATE_SECTIONS.length
              ? "Collapse All"
              : "Expand All"}
          </button>
        </div>

        <div className="space-y-2">
          {ESTIMATE_SECTIONS.map((section) => {
            const lines = getLinesBySection(results.estimateLines, section);
            const sectionSupplements = supplements.filter(
              (s) => s.section === section
            );
            if (lines.length === 0 && sectionSupplements.length === 0) return null;

            const isExpanded = expandedSections.has(section);
            const sectionTotal = estimate.sectionTotals[section];

            return (
              <div key={section} className="border border-gray-200 rounded-lg">
                <button
                  onClick={() => toggleSection(section)}
                  className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <svg
                      className={`w-4 h-4 text-gray-400 transition-transform ${
                        isExpanded ? "rotate-90" : ""
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M8.25 4.5l7.5 7.5-7.5 7.5"
                      />
                    </svg>
                    <span className="font-semibold text-gray-900">
                      {section}
                    </span>
                    {isOPEligible(section) && (
                      <span className="text-xs px-1.5 py-0.5 bg-red-100 text-kustom-red-dark rounded font-medium">
                        O&P Eligible
                      </span>
                    )}
                    {sectionSupplements.length > 0 && (
                      <span className="badge-supplement">
                        +{sectionSupplements.length} supplement
                      </span>
                    )}
                  </div>
                  <span className="font-bold text-gray-900 font-mono">
                    {formatCurrency(sectionTotal)}
                  </span>
                </button>

                {isExpanded && (
                  <div className="px-4 pb-4">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-200 text-left text-gray-500 text-xs font-medium">
                          <th className="pb-2 pr-3">Description</th>
                          <th className="pb-2 pr-3 text-right">Qty</th>
                          <th className="pb-2 pr-3">Unit</th>
                          <th className="pb-2 pr-3 text-right">Unit Cost</th>
                          <th className="pb-2 pr-3 text-right">Total</th>
                          <th className="pb-2">Code</th>
                        </tr>
                      </thead>
                      <tbody>
                        {lines.map((line, i) => (
                          <tr
                            key={i}
                            className="border-b border-gray-50 hover:bg-gray-50"
                          >
                            <td className="py-2 pr-3 text-gray-800">
                              {line.description}
                            </td>
                            <td className="py-2 pr-3 text-right font-mono">
                              {line.qty}
                            </td>
                            <td className="py-2 pr-3 text-gray-500">
                              {line.unit}
                            </td>
                            <td
                              className="py-2 pr-3 text-right font-mono cursor-pointer hover:bg-yellow-50"
                              onClick={() => {
                                const cellId = `${section}-${i}`;
                                setEditingCell(cellId);
                                setEditValue(line.unitCost.toString());
                              }}
                            >
                              {editingCell === `${section}-${i}` ? (
                                <input
                                  type="number"
                                  step="0.01"
                                  value={editValue}
                                  onChange={(e) => setEditValue(e.target.value)}
                                  onBlur={() => {
                                    const newCost = Number(editValue);
                                    if (newCost > 0 && newCost !== line.unitCost && onLinesChange) {
                                      const updated = results.estimateLines.map((l, idx) => {
                                        const lineIdx = results.estimateLines.filter(x => x.section === section).indexOf(line);
                                        if (l === line) {
                                          return { ...l, unitCost: newCost, total: Math.round(newCost * l.qty * 100) / 100 };
                                        }
                                        return l;
                                      });
                                      onLinesChange(updated);
                                    }
                                    setEditingCell(null);
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                                    if (e.key === "Escape") setEditingCell(null);
                                  }}
                                  className="w-20 px-1 py-0.5 border border-kustom-red rounded text-right text-sm"
                                  autoFocus
                                />
                              ) : (
                                <span title="Click to edit">{formatCurrency(line.unitCost)}</span>
                              )}
                            </td>
                            <td className="py-2 pr-3 text-right font-mono font-medium">
                              {formatCurrency(line.total)}
                            </td>
                            <td className="py-2 text-gray-400 text-xs font-mono">
                              {line.xactimateCode || "—"}
                            </td>
                          </tr>
                        ))}
                        {/* Supplement items */}
                        {sectionSupplements.map((s) => (
                          <tr
                            key={s.id}
                            className="border-b border-red-100 bg-red-50"
                          >
                            <td className="py-2 pr-3 text-gray-800">
                              <div className="flex items-center gap-2">
                                <span className="badge-supplement text-[10px]">
                                  SUPP
                                </span>
                                {s.description}
                              </div>
                            </td>
                            <td className="py-2 pr-3 text-right font-mono">
                              {s.qty}
                            </td>
                            <td className="py-2 pr-3 text-gray-500">
                              {s.unit}
                            </td>
                            <td className="py-2 pr-3 text-right font-mono">
                              {formatCurrency(s.unitCost)}
                            </td>
                            <td className="py-2 pr-3 text-right font-mono font-medium">
                              {formatCurrency(s.qty * s.unitCost)}
                            </td>
                            <td className="py-2">
                              <span
                                className={`text-xs font-medium px-1.5 py-0.5 rounded ${
                                  s.status === "approved"
                                    ? "bg-green-100 text-green-700"
                                    : s.status === "denied"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-yellow-100 text-yellow-700 cursor-pointer"
                                }`}
                              >
                                {s.status}
                              </span>
                              {s.status === "pending" && (
                                <div className="flex gap-1 mt-1">
                                  <button
                                    onClick={() =>
                                      updateSupplementStatus(s.id, "approved")
                                    }
                                    className="text-[10px] text-green-600 hover:underline"
                                  >
                                    Approve
                                  </button>
                                  <button
                                    onClick={() =>
                                      updateSupplementStatus(s.id, "denied")
                                    }
                                    className="text-[10px] text-red-600 hover:underline"
                                  >
                                    Deny
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* O&P Breakdown */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-3">
          Overhead & Profit Breakdown
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-600">
              Overhead ({results.overheadProfit.overheadPct}%) — applied to:{" "}
              {results.overheadProfit.appliesToSections.join(", ")}
            </span>
            <span className="font-mono font-medium">
              {formatCurrency(estimate.overheadAmount)}
            </span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-600">
              Profit ({results.overheadProfit.profitPct}%) — applied to same
              sections
            </span>
            <span className="font-mono font-medium">
              {formatCurrency(estimate.profitAmount)}
            </span>
          </div>
          <div className="flex justify-between py-2 font-semibold">
            <span>Total O&P</span>
            <span className="font-mono">
              {formatCurrency(estimate.opTotal)}
            </span>
          </div>
        </div>
      </div>

      {/* Contingency Toggle */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-900">
              Contingency (10%) — Optional
            </h3>
            <p className="text-sm text-gray-500 mt-0.5">
              Add a 10% contingency for unforeseen conditions
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={includeContingency}
              onChange={(e) => setIncludeContingency(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-kustom-red" />
          </label>
        </div>
        {includeContingency && (
          <div className="mt-3 flex justify-between text-sm font-medium">
            <span>Contingency Amount</span>
            <span className="font-mono">
              {formatCurrency(estimate.contingencyAmount)}
            </span>
          </div>
        )}
      </div>

      {/* Grand Total Summary */}
      <div className="card bg-kustom-gray text-white">
        <h3 className="font-semibold mb-3 text-gray-300">Estimate Summary</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-400">Mitigation Total</span>
            <span className="font-mono">
              {formatCurrency(estimate.mitigationTotal)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Reconstruction Total</span>
            <span className="font-mono">
              {formatCurrency(estimate.reconstructionTotal)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Overhead (10%)</span>
            <span className="font-mono">
              {formatCurrency(estimate.overheadAmount)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Profit (10%)</span>
            <span className="font-mono">
              {formatCurrency(estimate.profitAmount)}
            </span>
          </div>
          {includeContingency && (
            <div className="flex justify-between">
              <span className="text-gray-400">Contingency (10%)</span>
              <span className="font-mono">
                {formatCurrency(estimate.contingencyAmount)}
              </span>
            </div>
          )}
          <div className="flex justify-between pt-3 border-t border-gray-600 text-lg font-bold">
            <span>Grand Total</span>
            <span className="font-mono text-kustom-red">
              {formatCurrency(estimate.grandTotal)}
            </span>
          </div>
        </div>
      </div>

      {/* Regional Pricing Note */}
      <div className="text-center text-xs text-gray-400 py-2">
        Unit prices are AI-estimated. Verify against current Xactimate price
        list for KY before submitting to carrier.
      </div>
    </div>
  );
}
