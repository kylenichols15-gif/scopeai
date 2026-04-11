"use client";

import { useState } from "react";
import { DryingReading, AffectedRoom, JobIntake } from "@/types/job";

interface Props {
  readings: DryingReading[];
  rooms: AffectedRoom[];
  intake: JobIntake;
  onAddReading?: (reading: DryingReading) => void;
}

export default function DryingLog({ readings, rooms, intake, onAddReading }: Props) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newRoom, setNewRoom] = useState(rooms[0]?.name || "");
  const [newMaterial, setNewMaterial] = useState("Subfloor");
  const [newMoisture, setNewMoisture] = useState("");
  const [newTemp, setNewTemp] = useState("");
  const [newRH, setNewRH] = useState("");
  const [newGPP, setNewGPP] = useState("");

  // Remember technician name across readings
  const [newTech, setNewTech] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("koverageai-tech-name") || "";
    }
    return "";
  });

  function handleAddReading() {
    if (!newMoisture || !newTemp || !newRH || !newGPP || !newTech) return;
    // Save tech name for next time
    localStorage.setItem("koverageai-tech-name", newTech);
    const reading: DryingReading = {
      date: new Date().toISOString().split("T")[0],
      room: newRoom,
      material: newMaterial,
      moisturePct: Number(newMoisture),
      tempF: Number(newTemp),
      relativeHumidity: Number(newRH),
      gpp: Number(newGPP),
      technician: newTech,
    };
    onAddReading?.(reading);
    setShowAddForm(false);
    // Keep temp/RH/GPP — only clear moisture (changes per reading)
    setNewMoisture("");
  }
  const dates = Array.from(new Set(readings.map((r) => r.date))).sort();
  const [selectedDate, setSelectedDate] = useState(dates[dates.length - 1] || "");

  const filteredReadings = readings.filter((r) => r.date === selectedDate);
  const selectedDateIndex = dates.indexOf(selectedDate);

  // Get previous day reading for trend arrows
  function getPreviousReading(room: string, material: string): DryingReading | undefined {
    if (selectedDateIndex <= 0) return undefined;
    const prevDate = dates[selectedDateIndex - 1];
    return readings.find(
      (r) => r.date === prevDate && r.room === room && r.material === material
    );
  }

  function getTrendArrow(current: number, previous?: number): string {
    if (previous === undefined) return "";
    if (current < previous) return " ↓";
    if (current > previous) return " ↑";
    return " →";
  }

  function getTrendColor(current: number, previous?: number): string {
    if (previous === undefined) return "text-gray-900";
    if (current < previous) return "text-green-600";
    if (current > previous) return "text-red-600";
    return "text-gray-600";
  }

  // Drying goal based on category/class
  const dryingGoal =
    intake.waterClass === 4
      ? "Target varies by material — specialty drying required"
      : intake.waterClass === 3
      ? "Target: <15% wood, <1% drywall, RH <40%, GPP <40"
      : intake.waterClass === 2
      ? "Target: <15% wood, <1% drywall, RH <45%, GPP <50"
      : "Target: <15% wood, <1% drywall, RH <50%, GPP <55";

  const isComplete =
    selectedDate === dates[dates.length - 1] &&
    filteredReadings.every((r) => r.moisturePct <= 15);

  return (
    <div className="space-y-6">
      {/* Drying Goals */}
      <div className="card bg-blue-50 border-blue-200">
        <h3 className="font-semibold text-blue-900 mb-1">Drying Goals</h3>
        <p className="text-sm text-blue-800">
          Category {intake.waterCategory} / Class {intake.waterClass} — {dryingGoal}
        </p>
      </div>

      {/* Date Selector */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Moisture Readings</h2>
          <div className="flex items-center gap-2">
            {dates.map((date, i) => (
              <button
                key={date}
                onClick={() => setSelectedDate(date)}
                className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  date === selectedDate
                    ? "bg-kustom-red text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Day {i + 1}
              </button>
            ))}
          </div>
        </div>
        <p className="text-sm text-gray-500 mb-4">{selectedDate}</p>

        {/* Readings Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-gray-200 text-left text-gray-600 font-semibold">
                <th className="pb-3 pr-4">Room</th>
                <th className="pb-3 pr-4">Material</th>
                <th className="pb-3 pr-4 text-right">Moisture %</th>
                <th className="pb-3 pr-4 text-right">Temp (F)</th>
                <th className="pb-3 pr-4 text-right">RH %</th>
                <th className="pb-3 pr-4 text-right">GPP</th>
                <th className="pb-3">Technician</th>
              </tr>
            </thead>
            <tbody>
              {filteredReadings.map((reading, i) => {
                const prev = getPreviousReading(reading.room, reading.material);
                return (
                  <tr
                    key={i}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="py-3 pr-4 font-medium text-gray-900">
                      {reading.room}
                    </td>
                    <td className="py-3 pr-4 text-gray-600">{reading.material}</td>
                    <td
                      className={`py-3 pr-4 text-right font-mono font-bold ${
                        reading.moisturePct <= 15
                          ? "text-green-600"
                          : reading.moisturePct <= 25
                          ? "text-kustom-red"
                          : "text-red-600"
                      }`}
                    >
                      {reading.moisturePct}%
                      <span className={getTrendColor(reading.moisturePct, prev?.moisturePct)}>
                        {getTrendArrow(reading.moisturePct, prev?.moisturePct)}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-right font-mono text-gray-700">
                      {reading.tempF}
                    </td>
                    <td
                      className={`py-3 pr-4 text-right font-mono ${
                        reading.relativeHumidity <= 40
                          ? "text-green-600"
                          : reading.relativeHumidity <= 55
                          ? "text-kustom-red"
                          : "text-red-600"
                      }`}
                    >
                      {reading.relativeHumidity}%
                      <span className={getTrendColor(reading.relativeHumidity, prev?.relativeHumidity)}>
                        {getTrendArrow(reading.relativeHumidity, prev?.relativeHumidity)}
                      </span>
                    </td>
                    <td
                      className={`py-3 pr-4 text-right font-mono ${
                        reading.gpp <= 40
                          ? "text-green-600"
                          : reading.gpp <= 60
                          ? "text-kustom-red"
                          : "text-red-600"
                      }`}
                    >
                      {reading.gpp}
                      <span className={getTrendColor(reading.gpp, prev?.gpp)}>
                        {getTrendArrow(reading.gpp, prev?.gpp)}
                      </span>
                    </td>
                    <td className="py-3 text-gray-600">{reading.technician}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Reading Button + Form */}
      {onAddReading && (
        <div className="card">
          {!showAddForm ? (
            <button
              onClick={() => setShowAddForm(true)}
              className="btn-primary text-sm w-full sm:w-auto"
            >
              + Record Drying Reading
            </button>
          ) : (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">New Reading</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Room</label>
                  <select value={newRoom} onChange={e => setNewRoom(e.target.value)} className="w-full px-2 py-2 border border-gray-300 rounded-lg text-sm">
                    {rooms.map(r => <option key={r.name} value={r.name}>{r.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Material</label>
                  <select value={newMaterial} onChange={e => setNewMaterial(e.target.value)} className="w-full px-2 py-2 border border-gray-300 rounded-lg text-sm">
                    <option>Subfloor</option>
                    <option>Drywall</option>
                    <option>Baseboard</option>
                    <option>Carpet pad</option>
                    <option>Cabinet</option>
                    <option>Insulation</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Moisture %</label>
                  <input type="number" value={newMoisture} onChange={e => setNewMoisture(e.target.value)} placeholder="15" className="w-full px-2 py-2 border border-gray-300 rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Temp (F)</label>
                  <input type="number" value={newTemp} onChange={e => setNewTemp(e.target.value)} placeholder="78" className="w-full px-2 py-2 border border-gray-300 rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">RH %</label>
                  <input type="number" value={newRH} onChange={e => setNewRH(e.target.value)} placeholder="42" className="w-full px-2 py-2 border border-gray-300 rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">GPP</label>
                  <input type="number" value={newGPP} onChange={e => setNewGPP(e.target.value)} placeholder="45" className="w-full px-2 py-2 border border-gray-300 rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Technician</label>
                  <input type="text" value={newTech} onChange={e => setNewTech(e.target.value)} placeholder="J. Smith" className="w-full px-2 py-2 border border-gray-300 rounded-lg text-sm" />
                </div>
                <div className="flex items-end gap-2">
                  <button onClick={handleAddReading} className="btn-primary text-sm py-2 flex-1">Save</button>
                  <button onClick={() => setShowAddForm(false)} className="btn-outline text-sm py-2">Cancel</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Job Complete Declaration */}
      {isComplete && (
        <div className="card bg-green-50 border-green-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </div>
            <div>
              <h3 className="font-bold text-green-900">
                Drying Goals Achieved
              </h3>
              <p className="text-sm text-green-700">
                All materials at or below target moisture content. Equipment can
                be removed. Document final readings for carrier submission.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-3">Reading Guide</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="text-gray-600">At or below target</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-kustom-red" />
            <span className="text-gray-600">Approaching target</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span className="text-gray-600">Above target</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-green-600 font-mono">↓</span>
            <span className="text-gray-600">Improving from prior day</span>
          </div>
        </div>
      </div>
    </div>
  );
}
