"use client";

import { EquipmentItem } from "@/types/job";
import { formatCurrency } from "@/lib/estimateCalculator";

interface Props {
  equipment: EquipmentItem[];
}

export default function EquipmentPlan({ equipment }: Props) {
  const totalCost = equipment.reduce((sum, e) => sum + e.total, 0);

  return (
    <div className="space-y-6">
      {/* Equipment Table */}
      <div className="card">
        <h2 className="text-lg font-bold text-gray-900 mb-4">
          Equipment Deployment Plan
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-gray-200 text-left text-gray-600 font-semibold">
                <th className="pb-3 pr-4">Equipment</th>
                <th className="pb-3 pr-4 text-center">Qty</th>
                <th className="pb-3 pr-4">Placement</th>
                <th className="pb-3 pr-4 text-center">Days</th>
                <th className="pb-3 pr-4 text-right">Daily Rate</th>
                <th className="pb-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {equipment.map((item, i) => (
                <tr
                  key={i}
                  className="border-b border-gray-100 hover:bg-gray-50"
                >
                  <td className="py-3 pr-4 font-medium text-gray-900">
                    {item.type}
                  </td>
                  <td className="py-3 pr-4 text-center font-mono">
                    {item.qty}
                  </td>
                  <td className="py-3 pr-4 text-gray-600 text-xs">
                    {item.placement}
                  </td>
                  <td className="py-3 pr-4 text-center font-mono">
                    {item.durationDays}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono">
                    {item.dailyRate > 0
                      ? formatCurrency(item.dailyRate)
                      : "Included"}
                  </td>
                  <td className="py-3 text-right font-mono font-medium">
                    {item.total > 0 ? formatCurrency(item.total) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-gray-300 font-bold">
                <td colSpan={5} className="py-3 pr-4 text-right">
                  Equipment Total
                </td>
                <td className="py-3 text-right font-mono">
                  {formatCurrency(totalCost)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Monitoring Schedule */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-3">
          Monitoring Schedule
        </h3>
        <div className="space-y-3 text-sm">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="font-medium text-gray-800">Daily Readings Required</p>
              <p className="text-gray-600">
                Moisture readings, temperature, and relative humidity must be documented daily at each drying location until drying goals are achieved.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="font-medium text-gray-800">Equipment Verification</p>
              <p className="text-gray-600">
                Verify all equipment is operational each visit. Document any equipment failures or repositioning.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* IICRC Note */}
      <div className="card bg-blue-50 border-blue-200">
        <p className="text-sm text-blue-800">
          <span className="font-semibold">Per IICRC S500:</span> Drying
          validation requires daily psychrometric readings until drying goals are
          achieved. Equipment must remain in place until materials reach target
          moisture content.
        </p>
      </div>

      {/* Printable Equipment Log */}
      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900">
            Daily Equipment Log Template
          </h3>
          <span className="text-xs text-gray-400">For field technician use</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border border-gray-300">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-300 px-2 py-1.5">Date</th>
                <th className="border border-gray-300 px-2 py-1.5">Time</th>
                <th className="border border-gray-300 px-2 py-1.5">Equipment</th>
                <th className="border border-gray-300 px-2 py-1.5">Location</th>
                <th className="border border-gray-300 px-2 py-1.5">Status</th>
                <th className="border border-gray-300 px-2 py-1.5">Notes</th>
                <th className="border border-gray-300 px-2 py-1.5">Tech</th>
              </tr>
            </thead>
            <tbody>
              {[...Array(6)].map((_, i) => (
                <tr key={i}>
                  <td className="border border-gray-300 px-2 py-3">&nbsp;</td>
                  <td className="border border-gray-300 px-2 py-3">&nbsp;</td>
                  <td className="border border-gray-300 px-2 py-3">&nbsp;</td>
                  <td className="border border-gray-300 px-2 py-3">&nbsp;</td>
                  <td className="border border-gray-300 px-2 py-3">&nbsp;</td>
                  <td className="border border-gray-300 px-2 py-3">&nbsp;</td>
                  <td className="border border-gray-300 px-2 py-3">&nbsp;</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
