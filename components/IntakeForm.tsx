"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  LossType,
  WaterCategory,
  WaterClass,
  InsuranceCarrier,
  StructureType,
  INSURANCE_CARRIERS,
  LOSS_TYPE_LABELS,
  WATER_CATEGORY_LABELS,
  WATER_CLASS_LABELS,
} from "@/types/job";

export default function IntakeForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [projectAddress, setProjectAddress] = useState("");
  const [claimNumber, setClaimNumber] = useState("");
  const [insuranceCarrier, setInsuranceCarrier] = useState<InsuranceCarrier | "">("");
  const [policyNumber, setPolicyNumber] = useState("");
  const [dateOfLoss, setDateOfLoss] = useState("");
  const [lossType, setLossType] = useState<LossType | "">("");
  const [waterCategory, setWaterCategory] = useState<WaterCategory | "">("");
  const [waterClass, setWaterClass] = useState<WaterClass | "">("");
  const [affectedAreaSqft, setAffectedAreaSqft] = useState("");
  const [structureType, setStructureType] = useState<StructureType | "">("");
  const [contractorNotes, setContractorNotes] = useState("");

  function handleDemo() {
    setIsSubmitting(true);
    router.push("/results/demo-water-cat2-class3");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!projectAddress || !dateOfLoss || !lossType || !structureType) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectAddress,
          claimNumber: claimNumber || undefined,
          insuranceCarrier: insuranceCarrier || undefined,
          policyNumber: policyNumber || undefined,
          dateOfLoss,
          lossType,
          waterCategory: waterCategory || undefined,
          waterClass: waterClass || undefined,
          affectedAreaSqft: Number(affectedAreaSqft) || 0,
          structureType,
          contractorNotes: contractorNotes || undefined,
        }),
      });
      const data = await res.json();
      if (data.status === "complete") {
        router.push(`/results/${data.jobId}`);
      } else {
        router.push(`/processing/${data.jobId}`);
      }
    } catch {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    "w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-colors";
  const labelClass = "block text-sm font-medium text-gray-700 mb-1";

  return (
    <div>
      {/* Hero */}
      <section className="bg-charcoal text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">
            Insurance-Defensible Scopes
            <br />
            <span className="text-amber-500">in Minutes, Not Hours</span>
          </h1>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto mb-8">
            Upload a walkthrough video of the damage. ScopeAI generates a
            complete scope of work, Xactimate-style estimate, job plan, equipment
            schedule, and documentation package &mdash; built for Kustom US
            Restoration.
          </p>
          <a
            href="/results/demo-water-cat2-class3"
            className="btn-primary text-lg px-8 py-4 inline-block"
          >
            Try Demo Job
          </a>
          <p className="text-gray-500 text-sm mt-3">
            Cat 2 / Class 3 water loss &mdash; $47K residential job with full
            documentation
          </p>
        </div>
      </section>

      {/* Form */}
      <section className="max-w-4xl mx-auto px-4 py-12">
        <div className="card">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            New Job Intake
          </h2>
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Claim Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <span className="w-6 h-6 bg-amber-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                  1
                </span>
                Claim Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    Project Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    className={inputClass}
                    value={projectAddress}
                    onChange={(e) => setProjectAddress(e.target.value)}
                    placeholder="1842 Oakridge Drive, Louisville, KY 40214"
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>Claim Number</label>
                  <input
                    type="text"
                    className={inputClass}
                    value={claimNumber}
                    onChange={(e) => setClaimNumber(e.target.value)}
                    placeholder="CLM-2026-..."
                  />
                </div>
                <div>
                  <label className={labelClass}>Insurance Carrier</label>
                  <select
                    className={inputClass}
                    value={insuranceCarrier}
                    onChange={(e) =>
                      setInsuranceCarrier(e.target.value as InsuranceCarrier)
                    }
                  >
                    <option value="">Select carrier...</option>
                    {INSURANCE_CARRIERS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Policy Number</label>
                  <input
                    type="text"
                    className={inputClass}
                    value={policyNumber}
                    onChange={(e) => setPolicyNumber(e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    Date of Loss <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    className={inputClass}
                    value={dateOfLoss}
                    onChange={(e) => setDateOfLoss(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Loss Classification */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <span className="w-6 h-6 bg-amber-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                  2
                </span>
                Loss Classification
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>
                    Loss Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    className={inputClass}
                    value={lossType}
                    onChange={(e) => {
                      setLossType(e.target.value as LossType);
                      if (e.target.value !== "water") {
                        setWaterCategory("");
                        setWaterClass("");
                      }
                    }}
                    required
                  >
                    <option value="">Select loss type...</option>
                    {Object.entries(LOSS_TYPE_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>
                    Structure Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    className={inputClass}
                    value={structureType}
                    onChange={(e) =>
                      setStructureType(e.target.value as StructureType)
                    }
                    required
                  >
                    <option value="">Select structure...</option>
                    <option value="single_family">Single Family</option>
                    <option value="multi_family">Multi-Family</option>
                    <option value="commercial">Commercial</option>
                    <option value="industrial">Industrial</option>
                  </select>
                </div>

                {lossType === "water" && (
                  <>
                    <div>
                      <label className={labelClass}>Water Damage Category</label>
                      <select
                        className={inputClass}
                        value={waterCategory}
                        onChange={(e) =>
                          setWaterCategory(Number(e.target.value) as WaterCategory)
                        }
                      >
                        <option value="">Select category...</option>
                        {([1, 2, 3] as WaterCategory[]).map((cat) => (
                          <option key={cat} value={cat}>
                            {WATER_CATEGORY_LABELS[cat]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>Water Damage Class</label>
                      <select
                        className={inputClass}
                        value={waterClass}
                        onChange={(e) =>
                          setWaterClass(Number(e.target.value) as WaterClass)
                        }
                      >
                        <option value="">Select class...</option>
                        {([1, 2, 3, 4] as WaterClass[]).map((cls) => (
                          <option key={cls} value={cls}>
                            {WATER_CLASS_LABELS[cls]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                )}

                <div>
                  <label className={labelClass}>Affected Area (sq ft)</label>
                  <input
                    type="number"
                    className={inputClass}
                    value={affectedAreaSqft}
                    onChange={(e) => setAffectedAreaSqft(e.target.value)}
                    placeholder="1650"
                  />
                </div>
              </div>
            </div>

            {/* Contractor Notes */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <span className="w-6 h-6 bg-amber-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                  3
                </span>
                Contractor Notes
              </h3>
              <textarea
                className={`${inputClass} h-32`}
                value={contractorNotes}
                onChange={(e) => setContractorNotes(e.target.value)}
                placeholder="Add any verbal notes about the damage, hidden areas, or special conditions not visible on camera..."
              />
            </div>

            {/* Video Upload (visual placeholder) */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <span className="w-6 h-6 bg-amber-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                  4
                </span>
                Walkthrough Video
              </h3>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:border-amber-500 transition-colors cursor-pointer">
                <svg
                  className="mx-auto h-12 w-12 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z"
                  />
                </svg>
                <p className="mt-4 text-sm text-gray-600">
                  <span className="font-semibold text-amber-600">
                    Click to upload
                  </span>{" "}
                  or drag and drop
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  MP4, MOV, or AVI up to 500MB
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button
                type="submit"
                disabled={isSubmitting || !projectAddress || !dateOfLoss || !lossType || !structureType}
                className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Processing..." : "Generate Scope & Estimate"}
              </button>
              <a
                href="/results/demo-water-cat2-class3"
                className="btn-outline flex-1 text-center"
              >
                Load Demo Job Instead
              </a>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
