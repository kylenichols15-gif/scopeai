"use client";

import { JobResults, JobIntake, Supplement, WATER_CATEGORY_LABELS, WATER_CLASS_LABELS } from "@/types/job";

interface Props {
  results: JobResults;
  intake: JobIntake;
  supplements: Supplement[];
}

export default function ScopeOfWork({ results, intake, supplements }: Props) {
  const rooms = results.affectedRooms;
  const scopeItems = results.scopeItems;

  // Group scope items by room
  const itemsByRoom: Record<string, typeof scopeItems> = {};
  for (const item of scopeItems) {
    if (!itemsByRoom[item.room]) itemsByRoom[item.room] = [];
    itemsByRoom[item.room].push(item);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Scope of Work</h2>
            <p className="text-sm text-gray-500 mt-1">
              IICRC {intake.lossType === "water" ? "S500" : intake.lossType === "fire" ? "S700" : intake.lossType === "mold" ? "S520" : "Standard"} Classification
              {intake.waterCategory && ` | ${WATER_CATEGORY_LABELS[intake.waterCategory]}`}
              {intake.waterClass && ` | ${WATER_CLASS_LABELS[intake.waterClass]}`}
            </p>
          </div>
          <div className="text-right text-sm text-gray-500">
            <div>{intake.projectAddress}</div>
            <div>DOL: {intake.dateOfLoss}</div>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="card bg-amber-50 border-amber-200">
        <h3 className="font-semibold text-gray-900 mb-2">Executive Summary</h3>
        <p className="text-gray-700 text-sm leading-relaxed">{results.summary}</p>
      </div>

      {/* Room-by-Room Breakdown */}
      {rooms.map((room) => (
        <div key={room.name} className="card">
          <div className="flex items-center gap-3 mb-4">
            <h3 className="text-lg font-bold text-gray-900">{room.name}</h3>
            <span
              className={
                room.severity === "severe"
                  ? "badge-severe"
                  : room.severity === "moderate"
                  ? "badge-moderate"
                  : "badge-minor"
              }
            >
              {room.severity}
            </span>
            <span className="text-sm text-gray-500">{room.sqft} SF</span>
            {room.hiddenMoistureRisk && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
                Hidden Moisture Risk
              </span>
            )}
          </div>
          <p className="text-sm text-gray-600 mb-4">{room.damageDescription}</p>

          {/* Line items for this room */}
          {itemsByRoom[room.name] && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-left text-gray-500 font-medium">
                    <th className="pb-2 pr-4">Trade</th>
                    <th className="pb-2 pr-4">Description</th>
                    <th className="pb-2 pr-4">Action</th>
                    <th className="pb-2 pr-4 text-right">Qty</th>
                    <th className="pb-2">Unit</th>
                  </tr>
                </thead>
                <tbody>
                  {itemsByRoom[room.name].map((item, i) => (
                    <tr key={i} className="border-b border-gray-100">
                      <td className="py-2 pr-4">
                        <span className="inline-flex px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">
                          {item.trade}
                        </span>
                      </td>
                      <td className="py-2 pr-4 text-gray-800">{item.description}</td>
                      <td className="py-2 pr-4">
                        <span
                          className={`text-xs font-medium ${
                            item.action === "Remove"
                              ? "text-red-600"
                              : item.action === "Replace"
                              ? "text-blue-600"
                              : item.action === "Treat"
                              ? "text-amber-600"
                              : item.action === "Inspect"
                              ? "text-purple-600"
                              : "text-green-600"
                          }`}
                        >
                          {item.action}
                        </span>
                      </td>
                      <td className="py-2 pr-4 text-right font-mono">{item.qty}</td>
                      <td className="py-2 text-gray-500">{item.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Supplements for this room */}
          {supplements
            .filter((s) => s.room === room.name)
            .map((s) => (
              <div
                key={s.id}
                className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="badge-supplement">SUPPLEMENT</span>
                  <span className="text-xs text-gray-500">{s.dateAdded}</span>
                  <span
                    className={`text-xs font-medium px-1.5 py-0.5 rounded ${
                      s.status === "approved"
                        ? "bg-green-100 text-green-700"
                        : s.status === "denied"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {s.status}
                  </span>
                </div>
                <p className="text-sm text-gray-800">{s.description}</p>
                <p className="text-xs text-gray-500 mt-1">Reason: {s.reason}</p>
              </div>
            ))}
        </div>
      ))}

      {/* Missing Items Checklist */}
      {results.missingItemsChecklist.length > 0 && (
        <div className="card border-amber-200 bg-amber-50">
          <h3 className="font-semibold text-gray-900 mb-3">
            Items to Verify On-Site
          </h3>
          <ul className="space-y-2">
            {results.missingItemsChecklist.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <svg className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Adjuster Notes */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-3">
          Notes for Insurance Adjuster
        </h3>
        <p className="text-sm text-gray-700 leading-relaxed">
          {results.adjusterNotes}
        </p>
      </div>

      {/* Footer */}
      <div className="text-center text-xs text-gray-400 py-4">
        Generated by ScopeAI | Not a substitute for on-site inspection | All
        quantities subject to field verification
      </div>
    </div>
  );
}
