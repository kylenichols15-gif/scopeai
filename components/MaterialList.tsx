"use client";

import { MaterialItem } from "@/types/job";
import { formatCurrency } from "@/lib/estimateCalculator";

interface Props {
  materials: MaterialItem[];
}

export default function MaterialList({ materials }: Props) {
  // Group by trade
  const byTrade: Record<string, MaterialItem[]> = {};
  for (const item of materials) {
    if (!byTrade[item.trade]) byTrade[item.trade] = [];
    byTrade[item.trade].push(item);
  }

  const totalCost = materials.reduce((sum, m) => sum + m.estCost, 0);

  function exportCSV() {
    const headers = ["Material", "Spec", "Qty", "Unit", "Est Cost", "Trade", "Supplier Note"];
    const rows = materials.map((m) => [
      m.name,
      m.spec,
      m.qty,
      m.unit,
      m.estCost.toFixed(2),
      m.trade,
      m.supplierNote || "",
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "material-list.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Material List</h2>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-500">
              Total: {formatCurrency(totalCost)}
            </span>
            <button onClick={exportCSV} className="btn-outline text-sm px-3 py-1.5">
              Export CSV
            </button>
          </div>
        </div>

        {Object.entries(byTrade).map(([trade, items]) => {
          const tradeTotal = items.reduce((sum, m) => sum + m.estCost, 0);
          return (
            <div key={trade} className="mb-6 last:mb-0">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-800">{trade}</h3>
                <span className="text-sm font-mono text-gray-500">
                  {formatCurrency(tradeTotal)}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 text-left text-gray-500 text-xs font-medium">
                      <th className="pb-2 pr-3">Material</th>
                      <th className="pb-2 pr-3">Spec</th>
                      <th className="pb-2 pr-3 text-right">Qty</th>
                      <th className="pb-2 pr-3">Unit</th>
                      <th className="pb-2 pr-3 text-right">Est. Cost</th>
                      <th className="pb-2">Supplier</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, i) => (
                      <tr
                        key={i}
                        className="border-b border-gray-50 hover:bg-gray-50"
                      >
                        <td className="py-2 pr-3 font-medium text-gray-900">
                          {item.name}
                        </td>
                        <td className="py-2 pr-3 text-gray-600 text-xs">
                          {item.spec}
                        </td>
                        <td className="py-2 pr-3 text-right font-mono">
                          {item.qty}
                        </td>
                        <td className="py-2 pr-3 text-gray-500">{item.unit}</td>
                        <td className="py-2 pr-3 text-right font-mono">
                          {formatCurrency(item.estCost)}
                        </td>
                        <td className="py-2 text-gray-400 text-xs">
                          {item.supplierNote || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
