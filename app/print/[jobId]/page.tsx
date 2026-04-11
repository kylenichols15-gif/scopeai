"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Job, WATER_CATEGORY_LABELS, WATER_CLASS_LABELS, LOSS_TYPE_LABELS } from "@/types/job";
import {
  calculateEstimate,
  getLinesBySection,
  ESTIMATE_SECTIONS,
  isOPEligible,
  formatCurrency,
} from "@/lib/estimateCalculator";

type PrintMode = "full" | "scope-estimate" | "homeowner" | "photo" | "drying" | "carrier-summary";

export default function PrintPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const jobId = params.jobId as string;
  const mode = (searchParams.get("mode") as PrintMode) || "full";

  const [job, setJob] = useState<Job | null>(null);

  useEffect(() => {
    loadJob();
  }, [jobId]);

  // Print dialog triggered manually via button — no auto-print

  async function loadJob() {
    if (jobId === "demo-water-cat2-class3") {
      const { createDemoJob } = await import("@/demo/sampleJob");
      setJob(createDemoJob());
      return;
    }
    if (jobId === "demo-fire-residential") {
      const { createFireDemoJob } = await import("@/demo/fireJob");
      setJob(createFireDemoJob());
      return;
    }
    if (jobId === "demo-mold-commercial") {
      const { createMoldDemoJob } = await import("@/demo/moldJob");
      setJob(createMoldDemoJob());
      return;
    }
    // Load real job from localStorage
    const stored = localStorage.getItem(`koverageai-job-${jobId}`);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.results) {
        const { normalizeJobResults } = await import("@/lib/normalizeResults");
        normalizeJobResults(parsed.results);
      }
      setJob(parsed);
    }
  }

  if (!job || !job.results) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-600">Loading document...</p>
        <a href="/" className="text-kustom-red underline mt-4 inline-block">Back to Home</a>
      </div>
    );
  }

  const { intake, results, supplements } = job;
  const estimate = calculateEstimate(
    results.estimateLines,
    results.overheadProfit,
    supplements
  );

  const showScope = mode === "full" || mode === "scope-estimate";
  const showEstimate = mode === "full" || mode === "scope-estimate";
  const showPlan = mode === "full";
  const showEquipment = mode === "full";
  const showDrying = (mode === "full" || mode === "drying") && intake.lossType === "water";
  const showMaterials = mode === "full";
  const showHomeowner = mode === "homeowner";
  const showPhotos = mode === "full" || mode === "photo";
  const showCarrierSummary = mode === "carrier-summary";

  return (
    <div className="print-document">
      <style jsx global>{`
        @media print {
          body { margin: 0; font-size: 11px; color: #000; }
          .print-document { max-width: 100%; }
          .page-break { page-break-before: always; }
          .no-print { display: none !important; }
          @page { margin: 0.5in; }
        }
        @media screen {
          .print-document {
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            font-family: Inter, system-ui, sans-serif;
          }
        }
        .print-document table { border-collapse: collapse; width: 100%; }
        .print-document th, .print-document td {
          border: 1px solid #ddd; padding: 4px 8px; text-align: left; font-size: 11px;
        }
        .print-document th { background: #f3f4f6; font-weight: 600; }
        .print-document h1 { font-size: 20px; margin: 0 0 4px 0; }
        .print-document h2 { font-size: 16px; margin: 24px 0 8px 0; border-bottom: 2px solid #9E242B; padding-bottom: 4px; }
        .print-document h3 { font-size: 13px; margin: 16px 0 6px 0; }
        .print-document .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #32373c; padding-bottom: 12px; margin-bottom: 16px; }
        .print-document .header-left h1 span { color: #9E242B; }
        .print-document .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 24px; font-size: 11px; margin: 8px 0; }
        .print-document .info-grid dt { color: #666; font-weight: 500; }
        .print-document .info-grid dd { margin: 0; font-weight: 600; }
        .print-document .summary-box { background: #fffbeb; border: 1px solid #fcd34d; padding: 10px; border-radius: 4px; margin: 12px 0; }
        .print-document .section-total { text-align: right; font-weight: 700; font-size: 12px; }
        .print-document .footer { text-align: center; font-size: 9px; color: #999; margin-top: 24px; padding-top: 8px; border-top: 1px solid #ddd; }
        .print-document .badge { display: inline-block; padding: 1px 6px; border-radius: 3px; font-size: 9px; font-weight: 600; }
        .print-document .badge-severe { background: #fee2e2; color: #991b1b; }
        .print-document .badge-moderate { background: #ffedd5; color: #9a3412; }
        .print-document .badge-minor { background: #fef9c3; color: #854d0e; }
        .print-document .grand-total { font-size: 16px; font-weight: 800; text-align: right; padding: 8px; background: #32373c; color: white; }
        .print-document .sig-line { border-bottom: 1px solid #000; width: 300px; margin: 40px 0 4px 0; }
      `}</style>

      {/* Back button - screen only */}
      <div className="no-print" style={{ marginBottom: 16 }}>
        <button
          onClick={() => window.history.back()}
          style={{ padding: "8px 16px", background: "#32373c", color: "white", border: "none", borderRadius: 6, cursor: "pointer", marginRight: 8 }}
        >
          &larr; Back to Results
        </button>
        <button
          onClick={() => window.print()}
          style={{ padding: "8px 16px", background: "#9E242B", color: "white", border: "none", borderRadius: 6, cursor: "pointer" }}
        >
          Print / Save as PDF
        </button>
      </div>

      {/* Document Header */}
      <div className="header">
        <div className="header-left">
          <h1>Koverage<span>AI</span> {showHomeowner ? "— Authorization Package" : "— Scope & Estimate"}</h1>
          <div style={{ fontSize: 10, color: "#666" }}>Powered by Kustom US Restoration</div>
        </div>
        <div style={{ textAlign: "right", fontSize: 11 }}>
          <div style={{ fontWeight: 700 }}>{intake.projectAddress}</div>
          <div>Generated: {new Date().toLocaleDateString()}</div>
        </div>
      </div>

      {/* Job Info */}
      <dl className="info-grid">
        {intake.claimNumber && <><dt>Claim #</dt><dd>{intake.claimNumber}</dd></>}
        {intake.insuranceCarrier && <><dt>Carrier</dt><dd>{intake.insuranceCarrier}</dd></>}
        {intake.policyNumber && <><dt>Policy #</dt><dd>{intake.policyNumber}</dd></>}
        <dt>Date of Loss</dt><dd>{intake.dateOfLoss}</dd>
        <dt>Loss Type</dt><dd>{LOSS_TYPE_LABELS[intake.lossType]}{intake.waterCategory ? ` | Cat ${intake.waterCategory} / Class ${intake.waterClass}` : ""}</dd>
        <dt>Structure</dt><dd>{intake.structureType.replace("_", " ")}</dd>
        <dt>Affected Area</dt><dd>{intake.affectedAreaSqft} SF</dd>
        <dt>Date of Inspection</dt><dd>{intake.dateOfInspection}</dd>
      </dl>

      {/* HOMEOWNER AUTHORIZATION PACKAGE */}
      {showHomeowner && (
        <>
          <h2>Authorization to Perform Work</h2>
          <p style={{ fontSize: 11, lineHeight: 1.6 }}>
            I, the undersigned property owner or authorized representative, hereby authorize Kustom US Restoration
            to perform the restoration services described below at the property located at <strong>{intake.projectAddress}</strong>.
          </p>
          <div className="summary-box">
            <strong>Scope Summary:</strong> {results.summary}
          </div>
          <p style={{ fontSize: 11 }}>
            <strong>Estimated Cost Range:</strong> {formatCurrency(estimate.grandTotal * 0.9)} &mdash; {formatCurrency(estimate.grandTotal * 1.1)}
          </p>
          <p style={{ fontSize: 11 }}>
            <strong>Carrier / Claim:</strong> {intake.insuranceCarrier || "N/A"} / {intake.claimNumber || "N/A"}
          </p>
          <div className="sig-line" />
          <div style={{ fontSize: 10 }}>Property Owner / Authorized Representative &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Date: _______________</div>
          <div className="sig-line" style={{ marginTop: 30 }} />
          <div style={{ fontSize: 10 }}>Kustom US Restoration Representative &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Date: _______________</div>

          <h2 className="page-break">Notice of Work Commencement</h2>
          <p style={{ fontSize: 11, lineHeight: 1.6 }}>
            Work is scheduled to begin on ________________ at {intake.projectAddress}. The estimated project timeline is {results.phases.reduce((s, p) => s + p.durationDays, 0)} days across {results.phases.length} phases:
          </p>
          <ol style={{ fontSize: 11 }}>
            {results.phases.map((p) => (
              <li key={p.phaseNumber}><strong>{p.name}</strong> — {p.durationDays} days ({p.crewType})</li>
            ))}
          </ol>
          <p style={{ fontSize: 11 }}>
            <strong>Emergency Contact:</strong> Kustom US Restoration — (502) 555-0100
          </p>

          <h2 className="page-break">Direction to Pay</h2>
          <div style={{ fontSize: 10, background: "#f0f9ff", border: "1px solid #bae6fd", padding: 8, borderRadius: 4, marginBottom: 12 }}>
            <strong>What is this?</strong> A Direction to Pay authorizes your insurance company to send claim payments directly to your restoration contractor. This is standard in the restoration industry and ensures work can begin promptly. <strong>You retain all rights</strong> — if you are unsatisfied with the work, you can revoke this authorization at any time by notifying your carrier in writing. This does not affect your deductible or policy terms.
          </div>
          <p style={{ fontSize: 11, lineHeight: 1.6 }}>
            I, the undersigned property owner or authorized representative, hereby direct <strong>{intake.insuranceCarrier || "[Insurance Carrier]"}</strong> to pay
            all claim benefits under policy <strong>{intake.policyNumber || "[Policy Number]"}</strong>, claim <strong>{intake.claimNumber || "[Claim Number]"}</strong>,
            directly to Kustom US Restoration (Contractor License # _______________) for restoration services performed at {intake.projectAddress}.
          </p>
          <p style={{ fontSize: 10, lineHeight: 1.6, marginTop: 8 }}>
            <strong>Important disclosures:</strong><br />
            (a) This is a Direction to Pay, NOT an Assignment of Benefits (AOB). The policyholder retains all rights under their policy.<br />
            (b) The policyholder remains responsible for any applicable deductible as stated in their policy declarations.<br />
            (c) This authorization may be revoked at any time by written notice (certified mail or email) to the carrier and contractor.<br />
            (d) This authorization is limited to restoration services described in the scope of work and does not extend to unrelated claims or services.<br />
            (e) Subject to policy terms and conditions. Some policies may contain consent-to-repair provisions.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginTop: 30 }}>
            <div>
              <div className="sig-line" />
              <div style={{ fontSize: 10 }}>Property Owner / Authorized Representative</div>
              <div className="sig-line" style={{ marginTop: 16, width: 180 }} />
              <div style={{ fontSize: 10 }}>Date</div>
            </div>
            <div>
              <div className="sig-line" />
              <div style={{ fontSize: 10 }}>Witness (recommended)</div>
              <div className="sig-line" style={{ marginTop: 16, width: 180 }} />
              <div style={{ fontSize: 10 }}>Date</div>
            </div>
          </div>

          <h2 className="page-break">What to Expect — Your Insurance Claim</h2>
          <div style={{ fontSize: 11, lineHeight: 1.8 }}>
            <p><strong>1. Emergency Services (Days 1-3):</strong> Our team secures your property, extracts water/addresses immediate damage, and sets up drying or containment equipment. This is covered under the "mitigation" portion of your claim.</p>
            <p><strong>2. Scope Agreement (Days 3-7):</strong> Your insurance adjuster will review our scope of work and estimate. We work directly with your adjuster to reach agreement on the scope. You do not need to negotiate — that is our job.</p>
            <p><strong>3. Repairs &amp; Reconstruction:</strong> Once the scope is agreed upon, we begin reconstruction. We coordinate all trades (electrical, plumbing, drywall, flooring, painting) so you have a single point of contact.</p>
            <p><strong>4. Your Deductible:</strong> Your insurance deductible is your responsibility and is typically due at project start. The deductible amount is listed on your policy declarations page.</p>
            <p><strong>5. Supplements:</strong> If we discover additional damage during the project (hidden behind walls, under flooring, etc.), we document it and file a supplement with your carrier. This is normal and common — you will be notified before any additional work begins.</p>
            <p><strong>6. Completion &amp; Depreciation Holdback:</strong> Your carrier may withhold a portion of the payment (recoverable depreciation) until the work is completed. Once we finish, we submit proof of completion and the carrier releases the remaining funds.</p>
            <p><strong>7. Your Rights:</strong> In most states, you have the right to choose your own contractor (subject to your policy terms). You generally are not required to use a contractor recommended by your insurance company. You have the right to a fair settlement based on the actual cost of repairs. Consult your policy or an attorney if you have questions about your specific coverage.</p>
          </div>
          <p style={{ fontSize: 10, color: "#666", marginTop: 12 }}>
            Questions? Contact Kustom US Restoration — we are here to guide you through every step.
          </p>

          <div className="footer">
            Generated by KoverageAI | Kustom US Restoration | AI-assisted draft — must be reviewed and verified by a licensed estimator before submission | Not a substitute for on-site inspection
          </div>
        </>
      )}

      {/* CARRIER SUBMISSION SUMMARY */}
      {showCarrierSummary && (
        <>
          <h2>Carrier Submission Summary</h2>
          <table style={{ marginBottom: 16 }}>
            <tbody>
              <tr><td style={{ width: "50%", fontWeight: 600 }}>Claim Number</td><td>{intake.claimNumber || "—"}</td></tr>
              <tr><td style={{ fontWeight: 600 }}>Policy Number</td><td>{intake.policyNumber || "—"}</td></tr>
              <tr><td style={{ fontWeight: 600 }}>Date of Loss</td><td>{intake.dateOfLoss}</td></tr>
              <tr><td style={{ fontWeight: 600 }}>Date of Inspection</td><td>{intake.dateOfInspection}</td></tr>
              <tr><td style={{ fontWeight: 600 }}>Loss Type</td><td>{intake.lossType}{intake.waterCategory ? ` | Cat ${intake.waterCategory} / Class ${intake.waterClass}` : ""}</td></tr>
              <tr><td style={{ fontWeight: 600 }}>Affected Area</td><td>{intake.affectedAreaSqft} SF</td></tr>
              <tr><td style={{ fontWeight: 600 }}>Rooms Affected</td><td>{results.affectedRooms.length} ({results.affectedRooms.map(r => r.name).join(", ")})</td></tr>
              <tr><td style={{ fontWeight: 600 }}>Scope Line Items</td><td>{results.scopeItems.length}</td></tr>
              <tr><td style={{ fontWeight: 600 }}>Estimate Line Items</td><td>{results.estimateLines.length}</td></tr>
            </tbody>
          </table>

          <h3>Financial Summary</h3>
          <table>
            <tbody>
              <tr style={{ fontWeight: 600 }}><td>Mitigation Total</td><td style={{ textAlign: "right" }}>{formatCurrency(estimate.mitigationTotal)}</td></tr>
              <tr style={{ fontWeight: 600 }}><td>Reconstruction Total</td><td style={{ textAlign: "right" }}>{formatCurrency(estimate.reconstructionTotal)}</td></tr>
              <tr><td>Overhead (10%)</td><td style={{ textAlign: "right" }}>{formatCurrency(estimate.overheadAmount)}</td></tr>
              <tr><td>Profit (10%)</td><td style={{ textAlign: "right" }}>{formatCurrency(estimate.profitAmount)}</td></tr>
            </tbody>
          </table>
          <div className="grand-total" style={{ marginTop: 4 }}>
            Grand Total: {formatCurrency(estimate.grandTotal)}
          </div>

          <h3 style={{ marginTop: 20 }}>IICRC Compliance & Scope Justification</h3>
          <p style={{ fontSize: 11, lineHeight: 1.6 }}>{results.adjusterNotes}</p>

          <h3>Severity Assessment by Room</h3>
          <table>
            <thead><tr><th>Room</th><th>Area (SF)</th><th>Severity</th><th>Hidden Moisture Risk</th></tr></thead>
            <tbody>
              {results.affectedRooms.map((room) => (
                <tr key={room.name}>
                  <td>{room.name}</td>
                  <td style={{ textAlign: "right" }}>{room.sqft}</td>
                  <td><span className={`badge badge-${room.severity}`}>{room.severity}</span></td>
                  <td>{room.hiddenMoistureRisk ? "Yes — field verify" : "No"}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {results.missingItemsChecklist.length > 0 && (
            <>
              <h3>Items Pending Field Verification</h3>
              <ul style={{ fontSize: 10 }}>
                {results.missingItemsChecklist.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </>
          )}

          {supplements.length > 0 && (
            <>
              <h3>Filed Supplements ({supplements.length})</h3>
              <table>
                <thead><tr><th>Date</th><th>Room</th><th>Description</th><th>Amount</th><th>Status</th></tr></thead>
                <tbody>
                  {supplements.map(s => (
                    <tr key={s.id}>
                      <td>{s.dateAdded}</td>
                      <td>{s.room}</td>
                      <td style={{ fontSize: 10 }}>{s.description}</td>
                      <td style={{ textAlign: "right" }}>{formatCurrency(s.qty * s.unitCost)}</td>
                      <td>{s.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          <p style={{ fontSize: 9, color: "#999", textAlign: "center", marginTop: 16 }}>
            Full scope detail, line-item estimate, and photo documentation available upon request.
            Unit prices should be verified against current Xactimate price list.
          </p>

          <div className="footer">
            Generated by KoverageAI | Powered by Kustom US Restoration | AI-assisted draft — verify all items before submission
          </div>
        </>
      )}

      {/* SCOPE OF WORK */}
      {showScope && (
        <>
          <h2>Scope of Work</h2>
          <div className="summary-box">{results.summary}</div>

          {results.affectedRooms.map((room) => (
            <div key={room.name}>
              <h3>
                {room.name} — {room.sqft} SF
                <span className={`badge badge-${room.severity}`} style={{ marginLeft: 8 }}>
                  {room.severity}
                </span>
                {room.hiddenMoistureRisk && <span className="badge" style={{ background: "#dbeafe", color: "#1e40af", marginLeft: 4 }}>Hidden Moisture Risk</span>}
              </h3>
              <p style={{ fontSize: 10, color: "#555", margin: "4px 0 8px" }}>{room.damageDescription}</p>
              <table>
                <thead>
                  <tr><th>Trade</th><th>Description</th><th>Action</th><th style={{ textAlign: "right" }}>Qty</th><th>Unit</th></tr>
                </thead>
                <tbody>
                  {results.scopeItems.filter((i) => i.room === room.name).map((item, j) => (
                    <tr key={j}>
                      <td>{item.trade}</td>
                      <td>{item.description}</td>
                      <td>{item.action}</td>
                      <td style={{ textAlign: "right" }}>{item.qty}</td>
                      <td>{item.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {supplements.filter((s) => s.room === room.name).map((s) => (
                <div key={s.id} style={{ background: "#fffbeb", border: "1px solid #fcd34d", padding: 6, margin: "6px 0", borderRadius: 4, fontSize: 10 }}>
                  <strong>SUPPLEMENT ({s.status}):</strong> {s.description}<br />
                  <em>Reason: {s.reason}</em>
                </div>
              ))}
            </div>
          ))}

          {results.missingItemsChecklist.length > 0 && (
            <>
              <h3>Items to Verify On-Site</h3>
              <ul style={{ fontSize: 10 }}>
                {results.missingItemsChecklist.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </>
          )}

          <h3>Notes for Insurance Adjuster</h3>
          <p style={{ fontSize: 10, lineHeight: 1.5 }}>{results.adjusterNotes}</p>
        </>
      )}

      {/* COST ESTIMATE */}
      {showEstimate && (
        <>
          <h2 className={showScope ? "page-break" : ""}>Cost Estimate</h2>

          {ESTIMATE_SECTIONS.map((section) => {
            const lines = getLinesBySection(results.estimateLines, section);
            const sectionSupps = supplements.filter((s) => s.section === section && s.status === "approved");
            if (lines.length === 0 && sectionSupps.length === 0) return null;

            return (
              <div key={section} style={{ marginBottom: 12 }}>
                <h3 style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>{section} {isOPEligible(section) ? "(O&P Eligible)" : ""}</span>
                  <span>{formatCurrency(estimate.sectionTotals[section])}</span>
                </h3>
                <table>
                  <thead>
                    <tr><th>Description</th><th style={{ textAlign: "right" }}>Qty</th><th>Unit</th><th style={{ textAlign: "right" }}>Unit Cost</th><th style={{ textAlign: "right" }}>Total</th><th>Code</th></tr>
                  </thead>
                  <tbody>
                    {lines.map((line, i) => (
                      <tr key={i}>
                        <td>{line.description}</td>
                        <td style={{ textAlign: "right" }}>{line.qty}</td>
                        <td>{line.unit}</td>
                        <td style={{ textAlign: "right" }}>{formatCurrency(line.unitCost)}</td>
                        <td style={{ textAlign: "right" }}>{formatCurrency(line.total)}</td>
                        <td style={{ fontSize: 9, color: "#999" }}>{line.xactimateCode || "—"}</td>
                      </tr>
                    ))}
                    {sectionSupps.map((s) => (
                      <tr key={s.id} style={{ background: "#fffbeb" }}>
                        <td>SUPP: {s.description}</td>
                        <td style={{ textAlign: "right" }}>{s.qty}</td>
                        <td>{s.unit}</td>
                        <td style={{ textAlign: "right" }}>{formatCurrency(s.unitCost)}</td>
                        <td style={{ textAlign: "right" }}>{formatCurrency(s.qty * s.unitCost)}</td>
                        <td>—</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}

          {/* O&P + Totals */}
          <table style={{ marginTop: 16 }}>
            <tbody>
              <tr><td>Mitigation Total</td><td style={{ textAlign: "right" }}>{formatCurrency(estimate.mitigationTotal)}</td></tr>
              <tr><td>Reconstruction Total</td><td style={{ textAlign: "right" }}>{formatCurrency(estimate.reconstructionTotal)}</td></tr>
              <tr><td>Overhead (10%) — Structural, Electrical, Plumbing, HVAC, Finishes</td><td style={{ textAlign: "right" }}>{formatCurrency(estimate.overheadAmount)}</td></tr>
              <tr><td>Profit (10%) — same sections</td><td style={{ textAlign: "right" }}>{formatCurrency(estimate.profitAmount)}</td></tr>
            </tbody>
          </table>
          <div className="grand-total">
            Grand Total: {formatCurrency(estimate.grandTotal)}
          </div>
          <p style={{ fontSize: 9, color: "#999", textAlign: "center", marginTop: 8 }}>
            Unit prices are AI-estimated. Verify against current Xactimate price list for KY before submitting to carrier.
          </p>
        </>
      )}

      {/* JOB PLAN */}
      {showPlan && (
        <>
          <h2 className="page-break">Job Plan — {results.phases.reduce((s, p) => s + p.durationDays, 0)} Days</h2>
          {results.phases.map((phase) => (
            <div key={phase.phaseNumber} style={{ marginBottom: 12 }}>
              <h3>Phase {phase.phaseNumber}: {phase.name} — {phase.durationDays} days ({phase.crewType}){phase.permitsRequired ? " [PERMITS REQUIRED]" : ""}</h3>
              <table>
                <thead><tr><th>Task</th><th>Trade</th><th>Duration</th><th>Depends On</th></tr></thead>
                <tbody>
                  {phase.tasks.map((t, i) => (
                    <tr key={i}><td>{t.task}</td><td>{t.trade}</td><td>{t.durationDays}d</td><td>{t.dependsOn || "—"}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </>
      )}

      {/* EQUIPMENT */}
      {showEquipment && (
        <>
          <h2>Equipment Plan</h2>
          <table>
            <thead><tr><th>Equipment</th><th style={{ textAlign: "center" }}>Qty</th><th>Placement</th><th style={{ textAlign: "center" }}>Days</th><th style={{ textAlign: "right" }}>Daily Rate</th><th style={{ textAlign: "right" }}>Total</th></tr></thead>
            <tbody>
              {results.equipment.map((e, i) => (
                <tr key={i}><td>{e.type}</td><td style={{ textAlign: "center" }}>{e.qty}</td><td style={{ fontSize: 10 }}>{e.placement}</td><td style={{ textAlign: "center" }}>{e.durationDays}</td><td style={{ textAlign: "right" }}>{e.dailyRate > 0 ? formatCurrency(e.dailyRate) : "Incl."}</td><td style={{ textAlign: "right" }}>{e.total > 0 ? formatCurrency(e.total) : "—"}</td></tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {/* DRYING LOG */}
      {showDrying && (
        <>
          <h2 className="page-break">Drying & Moisture Log</h2>
          <p style={{ fontSize: 10, background: "#dbeafe", padding: 6, borderRadius: 4 }}>
            Category {intake.waterCategory} / Class {intake.waterClass} — Target: &lt;15% wood, &lt;1% drywall, RH &lt;40%, GPP &lt;40
          </p>
          <table>
            <thead><tr><th>Date</th><th>Room</th><th>Material</th><th style={{ textAlign: "right" }}>Moisture %</th><th style={{ textAlign: "right" }}>Temp (F)</th><th style={{ textAlign: "right" }}>RH %</th><th style={{ textAlign: "right" }}>GPP</th><th>Tech</th></tr></thead>
            <tbody>
              {results.dryingReadings.map((r, i) => (
                <tr key={i}><td>{r.date}</td><td>{r.room}</td><td>{r.material}</td><td style={{ textAlign: "right" }}>{r.moisturePct}%</td><td style={{ textAlign: "right" }}>{r.tempF}</td><td style={{ textAlign: "right" }}>{r.relativeHumidity}%</td><td style={{ textAlign: "right" }}>{r.gpp}</td><td>{r.technician}</td></tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {/* MATERIALS */}
      {showMaterials && (
        <>
          <h2 className="page-break">Material List</h2>
          <table>
            <thead><tr><th>Material</th><th>Spec</th><th style={{ textAlign: "right" }}>Qty</th><th>Unit</th><th style={{ textAlign: "right" }}>Est. Cost</th><th>Trade</th></tr></thead>
            <tbody>
              {results.materials.map((m, i) => (
                <tr key={i}><td>{m.name}</td><td style={{ fontSize: 10 }}>{m.spec}</td><td style={{ textAlign: "right" }}>{m.qty}</td><td>{m.unit}</td><td style={{ textAlign: "right" }}>{formatCurrency(m.estCost)}</td><td>{m.trade}</td></tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {/* PHOTOS */}
      {showPhotos && results.photos.length > 0 && (
        <>
          <h2 className="page-break">Photo Documentation</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {results.photos.map((photo, i) => (
              <div key={photo.id} style={{ border: "1px solid #ddd", borderRadius: 4, padding: 8 }}>
                <div style={{ background: "#f3f4f6", height: 120, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 4, marginBottom: 6, fontSize: 10, color: "#999" }}>
                  [Photo {i + 1} — {photo.room}]
                </div>
                <div style={{ fontSize: 10, fontWeight: 600 }}>{photo.room} — {photo.timestamp}s</div>
                <div style={{ fontSize: 9, color: "#666" }}>{photo.caption}</div>
                <div style={{ fontSize: 9, color: "#999", marginTop: 2 }}>Tags: {photo.damageTags.join(", ")}</div>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="footer">
        Generated by KoverageAI | Powered by Kustom US Restoration | AI-assisted draft — verify all items before submission | AI-assisted draft — must be reviewed and verified by a licensed estimator before carrier submission | All quantities subject to field verification
      </div>
    </div>
  );
}
