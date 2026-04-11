"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { Job } from "@/types/job";
import { WATER_CATEGORY_LABELS, WATER_CLASS_LABELS, LOSS_TYPE_LABELS } from "@/types/job";
import ScopeOfWork from "@/components/ScopeOfWork";
import CostEstimate from "@/components/CostEstimate";
import JobPlan from "@/components/JobPlan";
import EquipmentPlan from "@/components/EquipmentPlan";
import DryingLog from "@/components/DryingLog";
import MaterialList from "@/components/MaterialList";
import SupplementModal from "@/components/SupplementModal";
import ExportMenu from "@/components/ExportMenu";
import { calculateEstimate, formatCurrency } from "@/lib/estimateCalculator";

const TABS = [
  { key: "scope", label: "Scope of Work" },
  { key: "estimate", label: "Cost Estimate" },
  { key: "plan", label: "Job Plan" },
  { key: "equipment", label: "Equipment" },
  { key: "drying", label: "Drying Log" },
  { key: "materials", label: "Materials" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export default function ResultsPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const jobId = params.jobId as string;

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSupplementModal, setShowSupplementModal] = useState(false);

  const activeTab = (searchParams.get("tab") as TabKey) || "scope";

  useEffect(() => {
    fetchJob();
  }, [jobId]);

  async function fetchJob() {
    try {
      // Demo jobs — load directly without API
      if (jobId === "demo-water-cat2-class3") {
        const { createDemoJob } = await import("@/demo/sampleJob");
        setJob(createDemoJob());
        setLoading(false);
        return;
      }
      if (jobId === "demo-fire-residential") {
        const { createFireDemoJob } = await import("@/demo/fireJob");
        setJob(createFireDemoJob());
        setLoading(false);
        return;
      }
      if (jobId === "demo-mold-commercial") {
        const { createMoldDemoJob } = await import("@/demo/moldJob");
        setJob(createMoldDemoJob());
        setLoading(false);
        return;
      }

      // Real job — load from localStorage
      const stored = localStorage.getItem(`koverageai-job-${jobId}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Normalize field names from Claude API response (snake_case → camelCase)
        if (parsed.results) {
          const r = parsed.results;
          if (r.affected_rooms && !r.affectedRooms) r.affectedRooms = r.affected_rooms;
          if (r.scope_items && !r.scopeItems) r.scopeItems = r.scope_items;
          if (r.estimate_lines && !r.estimateLines) r.estimateLines = r.estimate_lines;
          if (r.overhead_profit && !r.overheadProfit) r.overheadProfit = r.overhead_profit;
          if (r.equipment_plan && !r.equipment) r.equipment = r.equipment_plan;
          if (r.drying_readings && !r.dryingReadings) r.dryingReadings = r.drying_readings;
          if (r.missing_items_checklist && !r.missingItemsChecklist) r.missingItemsChecklist = r.missing_items_checklist;
          if (r.adjuster_notes && !r.adjusterNotes) r.adjusterNotes = r.adjuster_notes;
          if (r.total_mitigation && !r.totalMitigation) r.totalMitigation = r.total_mitigation;
          if (r.total_reconstruction && !r.totalReconstruction) r.totalReconstruction = r.total_reconstruction;
          if (r.total_before_op && !r.totalBeforeOP) r.totalBeforeOP = r.total_before_op;
          if (r.total_with_op && !r.totalWithOP) r.totalWithOP = r.total_with_op;
          // Normalize nested arrays
          if (r.affectedRooms) {
            r.affectedRooms = r.affectedRooms.map((room: any) => ({
              name: room.name,
              sqft: room.sqft,
              damageDescription: room.damage_description || room.damageDescription || "",
              severity: room.severity || "moderate",
              hiddenMoistureRisk: room.hidden_moisture_risk ?? room.hiddenMoistureRisk ?? false,
            }));
          }
          if (r.scopeItems) {
            r.scopeItems = r.scopeItems.map((item: any) => ({
              room: item.room,
              trade: item.trade,
              description: item.description,
              action: item.action,
              unit: item.unit,
              qty: item.qty,
              notes: item.notes,
            }));
          }
          if (r.estimateLines) {
            r.estimateLines = r.estimateLines.map((line: any) => ({
              description: line.description,
              section: line.section,
              qty: line.qty,
              unit: line.unit,
              unitCost: line.unit_cost ?? line.unitCost ?? 0,
              total: line.total,
              xactimateCode: line.xactimate_code || line.xactimateCode || "",
            }));
          }
          if (r.overheadProfit) {
            r.overheadProfit = {
              overheadPct: r.overheadProfit.overhead_pct ?? r.overheadProfit.overheadPct ?? 10,
              profitPct: r.overheadProfit.profit_pct ?? r.overheadProfit.profitPct ?? 10,
              appliesToSections: r.overheadProfit.applies_to_sections || r.overheadProfit.appliesToSections || ["Structural", "Electrical", "Plumbing", "HVAC", "Finishes"],
            };
          }
          if (r.equipment) {
            r.equipment = r.equipment.map((e: any) => ({
              type: e.type,
              qty: e.qty,
              placement: e.placement,
              durationDays: e.duration_days ?? e.durationDays ?? 5,
              dailyRate: e.daily_rate ?? e.dailyRate ?? 0,
              total: e.total ?? 0,
            }));
          }
          if (r.materials) {
            r.materials = r.materials.map((m: any) => ({
              name: m.name,
              spec: m.spec || "",
              qty: m.qty,
              unit: m.unit,
              estCost: m.est_cost ?? m.estCost ?? 0,
              trade: m.trade,
              supplierNote: m.supplier_note || m.supplierNote || "",
            }));
          }
          if (r.phases) {
            r.phases = r.phases.map((p: any) => ({
              phaseNumber: p.phase_number ?? p.phaseNumber,
              name: p.name,
              durationDays: p.duration_days ?? p.durationDays ?? 1,
              tasks: (p.tasks || []).map((t: any) => ({
                task: t.task,
                trade: t.trade,
                dependsOn: t.depends_on ?? t.dependsOn ?? null,
                durationDays: t.duration_days ?? t.durationDays ?? 1,
              })),
              crewType: p.crew_type ?? p.crewType ?? "",
              permitsRequired: p.permits_required ?? p.permitsRequired ?? false,
            }));
          }
          // Defaults for missing fields
          if (!r.affectedRooms) r.affectedRooms = [];
          if (!r.scopeItems) r.scopeItems = [];
          if (!r.estimateLines) r.estimateLines = [];
          if (!r.overheadProfit) r.overheadProfit = { overheadPct: 10, profitPct: 10, appliesToSections: ["Structural","Electrical","Plumbing","HVAC","Finishes"] };
          if (!r.phases) r.phases = [];
          if (!r.equipment) r.equipment = [];
          if (!r.dryingReadings) r.dryingReadings = [];
          if (!r.materials) r.materials = [];
          if (!r.missingItemsChecklist) r.missingItemsChecklist = [];
          if (!r.adjusterNotes) r.adjusterNotes = "";
          if (!r.photos) r.photos = [];
          if (!r.summary) r.summary = "";
        }
        setJob(parsed);
        setLoading(false);
        return;
      }

      // No data found
      setLoading(false);
    } catch {
      setLoading(false);
    }
  }

  function setTab(tab: TabKey) {
    const newParams = new URLSearchParams(searchParams.toString());
    newParams.set("tab", tab);
    router.push(`/results/${jobId}?${newParams.toString()}`, { scroll: false });
  }

  function handleSupplementAdded() {
    fetchJob();
    setShowSupplementModal(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-kustom-red border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-gray-600 font-medium">Loading results...</p>
        </div>
      </div>
    );
  }

  if (!job || !job.results) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold text-gray-900">Job Not Found</h2>
        <p className="text-gray-600 mt-2">
          This job may have expired or does not exist.
        </p>
        <a href="/" className="btn-primary inline-block mt-6">
          Start New Job
        </a>
      </div>
    );
  }

  const { intake, results, supplements } = job;
  const hasSupplements = supplements.length > 0;

  return (
    <div>
      {/* Info Bar */}
      <div className="info-bar">
        <div className="info-bar-item">
          <span className="info-bar-label">Address:</span>
          <span>{intake.projectAddress}</span>
        </div>
        {intake.claimNumber && (
          <div className="info-bar-item">
            <span className="info-bar-label">Claim #:</span>
            <span>{intake.claimNumber}</span>
          </div>
        )}
        {intake.insuranceCarrier && (
          <div className="info-bar-item">
            <span className="info-bar-label">Carrier:</span>
            <span>{intake.insuranceCarrier}</span>
          </div>
        )}
        <div className="info-bar-item">
          <span className="info-bar-label">DOL:</span>
          <span>{intake.dateOfLoss}</span>
        </div>
        <div className="info-bar-item">
          <span className="info-bar-label">Type:</span>
          <span>
            {LOSS_TYPE_LABELS[intake.lossType]}
            {intake.waterCategory &&
              ` | Cat ${intake.waterCategory}`}
            {intake.waterClass && ` / Class ${intake.waterClass}`}
          </span>
        </div>
        <div className="info-bar-item">
          <span className="info-bar-label">Generated:</span>
          <span>{new Date().toLocaleDateString()}</span>
        </div>
      </div>

      {/* Stats Banner */}
      {(() => {
        const est = calculateEstimate(
          results.estimateLines || [],
          results.overheadProfit || { overheadPct: 10, profitPct: 10, appliesToSections: [] },
          supplements
        );
        const procTime = (job as any).processingSeconds;
        return (
          <div className="bg-kustom-red text-white px-4 py-3">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-4 text-sm">
                {procTime && (
                  <div className="flex items-center gap-1.5">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                    </svg>
                    <span className="font-bold">Generated in {procTime}s</span>
                    <span className="text-white/70">vs 2-4 hours manual</span>
                  </div>
                )}
                <div className="hidden sm:flex items-center gap-4 text-white/90">
                  <span>{results.affectedRooms.length} rooms</span>
                  <span>{results.scopeItems.length} scope items</span>
                  <span>{results.estimateLines.length} estimate lines</span>
                  <span>{results.phases.length} phases</span>
                </div>
              </div>
              <div className="text-lg font-bold">
                {formatCurrency(est.grandTotal)}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Tabs + Actions */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between">
            <nav className="flex overflow-x-auto -mb-px scrollbar-hide" style={{ WebkitOverflowScrolling: "touch", scrollbarWidth: "none" }}>
              {TABS.map((tab) => {
                // Hide drying tab for non-water jobs
                if (tab.key === "drying" && intake.lossType !== "water")
                  return null;

                return (
                  <button
                    key={tab.key}
                    onClick={() => setTab(tab.key)}
                    className={`whitespace-nowrap px-4 py-4 text-sm ${
                      activeTab === tab.key ? "tab-active" : "tab-inactive"
                    }`}
                  >
                    {tab.label}
                    {tab.key === "scope" && hasSupplements && (
                      <span className="ml-1.5 badge-supplement">
                        +{supplements.length}
                      </span>
                    )}
                    {tab.key === "estimate" && hasSupplements && (
                      <span className="ml-1.5 badge-supplement">
                        +{supplements.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="flex items-center gap-2 py-2">
              <button
                onClick={() => setShowSupplementModal(true)}
                className="btn-outline text-sm px-3 py-1.5"
              >
                + Supplement
              </button>
              <ExportMenu job={job} />
            </div>
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === "scope" && (
          <ScopeOfWork
            results={results}
            intake={intake}
            supplements={supplements}
          />
        )}
        {activeTab === "estimate" && (
          <CostEstimate
            results={results}
            supplements={supplements}
            jobId={job.id}
            onSupplementStatusChange={fetchJob}
          />
        )}
        {activeTab === "plan" && <JobPlan phases={results.phases} />}
        {activeTab === "equipment" && (
          <EquipmentPlan equipment={results.equipment} />
        )}
        {activeTab === "drying" && (
          <DryingLog
            readings={results.dryingReadings}
            rooms={results.affectedRooms}
            intake={intake}
          />
        )}
        {activeTab === "materials" && (
          <MaterialList materials={results.materials} />
        )}
      </div>

      {/* Supplement Modal */}
      {showSupplementModal && (
        <SupplementModal
          jobId={job.id}
          rooms={results.affectedRooms.map((r) => r.name)}
          onClose={() => setShowSupplementModal(false)}
          onAdded={handleSupplementAdded}
        />
      )}
    </div>
  );
}
