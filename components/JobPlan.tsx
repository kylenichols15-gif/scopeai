"use client";

import { useState } from "react";
import { Phase } from "@/types/job";

interface Props {
  phases: Phase[];
  onPhaseStatusChange?: (phaseNumber: number, status: string) => void;
}

type PhaseStatus = "not_started" | "in_progress" | "complete";

const PHASE_COLORS = [
  "border-blue-500 bg-blue-50",
  "border-red-500 bg-red-50",
  "border-kustom-red bg-red-50",
  "border-green-500 bg-green-50",
];

export default function JobPlan({ phases, onPhaseStatusChange }: Props) {
  const [phaseStatuses, setPhaseStatuses] = useState<Record<number, PhaseStatus>>(() => {
    const initial: Record<number, PhaseStatus> = {};
    phases.forEach((p) => { initial[p.phaseNumber] = "not_started"; });
    return initial;
  });

  function cycleStatus(phaseNumber: number) {
    const current = phaseStatuses[phaseNumber] || "not_started";
    const next: PhaseStatus = current === "not_started" ? "in_progress" : current === "in_progress" ? "complete" : "not_started";
    setPhaseStatuses({ ...phaseStatuses, [phaseNumber]: next });
    onPhaseStatusChange?.(phaseNumber, next);
  }

  const totalDays = phases.reduce((sum, p) => sum + p.durationDays, 0);

  return (
    <div className="space-y-6">
      {/* Summary Bar */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">
            Project Timeline — {totalDays} Days Total
          </h2>
        </div>

        {/* Visual Timeline */}
        <div className="flex gap-1 h-8 rounded-lg overflow-hidden">
          {phases.map((phase, i) => {
            const widthPct = (phase.durationDays / totalDays) * 100;
            const colors = [
              "bg-blue-500",
              "bg-red-500",
              "bg-kustom-red",
              "bg-green-500",
            ];
            return (
              <div
                key={phase.phaseNumber}
                className={`${colors[i % colors.length]} flex items-center justify-center text-white text-xs font-bold`}
                style={{ width: `${widthPct}%` }}
                title={`Phase ${phase.phaseNumber}: ${phase.name} (${phase.durationDays}d)`}
              >
                {widthPct > 15 && `P${phase.phaseNumber}`}
              </div>
            );
          })}
        </div>
        <div className="flex gap-1 mt-1">
          {phases.map((phase, i) => {
            const widthPct = (phase.durationDays / totalDays) * 100;
            return (
              <div
                key={phase.phaseNumber}
                className="text-[10px] text-gray-500 text-center"
                style={{ width: `${widthPct}%` }}
              >
                {phase.durationDays}d
              </div>
            );
          })}
        </div>
      </div>

      {/* Phase Cards */}
      {phases.map((phase, i) => (
        <div
          key={phase.phaseNumber}
          className={`card border-l-4 ${PHASE_COLORS[i % PHASE_COLORS.length]}`}
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-3">
                <span className="text-2xl font-black text-gray-300">
                  {String(phase.phaseNumber).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    {phase.name}
                  </h3>
                  <p className="text-sm text-gray-500">{phase.crewType}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => cycleStatus(phase.phaseNumber)}
                className={`px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                  phaseStatuses[phase.phaseNumber] === "complete"
                    ? "bg-green-100 text-green-700"
                    : phaseStatuses[phase.phaseNumber] === "in_progress"
                    ? "bg-blue-100 text-blue-700 animate-pulse"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {phaseStatuses[phase.phaseNumber] === "complete"
                  ? "Complete"
                  : phaseStatuses[phase.phaseNumber] === "in_progress"
                  ? "In Progress"
                  : "Not Started"}
              </button>
              {phase.permitsRequired && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-medium">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                  Permits Required
                </span>
              )}
              <span className="text-sm font-semibold text-gray-600">
                {phase.durationDays} days
              </span>
            </div>
          </div>

          {/* Tasks */}
          <div className="space-y-2">
            {phase.tasks.map((task, j) => (
              <div
                key={j}
                className="flex items-center gap-3 py-2 px-3 bg-white rounded-lg border border-gray-100"
              >
                <div className="w-2 h-2 rounded-full bg-gray-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-800">
                    {task.task}
                  </div>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-xs text-gray-500">
                      Trade: {task.trade}
                    </span>
                    <span className="text-xs text-gray-500">
                      {task.durationDays}d
                    </span>
                    {task.dependsOn && (
                      <span className="text-xs text-blue-600 flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m9.86-4.486a4.5 4.5 0 00-1.242-7.244l-4.5-4.5a4.5 4.5 0 00-6.364 6.364L4.3 8.82" />
                        </svg>
                        After: {task.dependsOn}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
