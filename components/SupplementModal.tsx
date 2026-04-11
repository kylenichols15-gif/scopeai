"use client";

import { useState } from "react";
import { Trade, Unit, EstimateSection } from "@/types/job";

interface Props {
  jobId: string;
  rooms: string[];
  onClose: () => void;
  onAdded: () => void;
}

const TRADES: Trade[] = [
  "Demo",
  "Dry-out",
  "Structural",
  "Electrical",
  "Plumbing",
  "HVAC",
  "Finishes",
  "Contents",
  "General",
];

const UNITS: Unit[] = ["SF", "LF", "EA", "SY", "SQ", "HR", "LS", "DAY"];

const SECTIONS: EstimateSection[] = [
  "Mitigation",
  "Demo & Disposal",
  "Structural",
  "Electrical",
  "Plumbing",
  "HVAC",
  "Finishes",
  "Contents",
  "Equipment",
  "General",
];

export default function SupplementModal({ jobId, rooms, onClose, onAdded }: Props) {
  const [room, setRoom] = useState(rooms[0] || "");
  const [trade, setTrade] = useState<Trade>("Demo");
  const [description, setDescription] = useState("");
  const [qty, setQty] = useState("");
  const [unit, setUnit] = useState<Unit>("SF");
  const [unitCost, setUnitCost] = useState("");
  const [reason, setReason] = useState("");
  const [section, setSection] = useState<EstimateSection>("Demo & Disposal");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await fetch("/api/supplement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId,
          room,
          trade,
          description,
          qty: Number(qty),
          unit,
          unitCost: Number(unitCost),
          reason,
          section,
        }),
      });
      onAdded();
    } catch {
      setSubmitting(false);
      alert("Failed to add supplement. Please try again.");
    }
  }

  const inputClass =
    "w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm focus:ring-2 focus:ring-kustom-red focus:border-kustom-red outline-none";

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-900">Add Supplement Item</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Room
              </label>
              <select
                className={inputClass}
                value={room}
                onChange={(e) => setRoom(e.target.value)}
              >
                {rooms.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Trade
              </label>
              <select
                className={inputClass}
                value={trade}
                onChange={(e) => setTrade(e.target.value as Trade)}
              >
                {TRADES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Estimate Section
            </label>
            <select
              className={inputClass}
              value={section}
              onChange={(e) => setSection(e.target.value as EstimateSection)}
            >
              {SECTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              className={`${inputClass} h-20`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the additional work required..."
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Qty
              </label>
              <input
                type="number"
                className={inputClass}
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                placeholder="1"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Unit
              </label>
              <select
                className={inputClass}
                value={unit}
                onChange={(e) => setUnit(e.target.value as Unit)}
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Unit Cost
              </label>
              <input
                type="number"
                step="0.01"
                className={inputClass}
                value={unitCost}
                onChange={(e) => setUnitCost(e.target.value)}
                placeholder="0.00"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Reason for Supplement
            </label>
            <textarea
              className={`${inputClass} h-20`}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why this was not in the original scope..."
              required
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting || !description || !qty || !unitCost || !reason}
              className="btn-primary flex-1 disabled:opacity-50"
            >
              {submitting ? "Adding..." : "Add Supplement"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn-outline flex-1"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
