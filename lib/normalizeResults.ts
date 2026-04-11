import { JobResults } from "@/types/job";

/**
 * Normalizes Claude API response from snake_case to camelCase.
 * Handles missing fields with safe defaults.
 * Used by both results page and print page.
 */
export function normalizeJobResults(r: any): void {
  if (!r) return;

  // Top-level field renames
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
  if (!r.overheadProfit) r.overheadProfit = { overheadPct: 10, profitPct: 10, appliesToSections: ["Structural", "Electrical", "Plumbing", "HVAC", "Finishes"] };
  if (!r.phases) r.phases = [];
  if (!r.equipment) r.equipment = [];
  if (!r.dryingReadings) r.dryingReadings = [];
  if (!r.materials) r.materials = [];
  if (!r.missingItemsChecklist) r.missingItemsChecklist = [];
  if (!r.adjusterNotes) r.adjusterNotes = "";
  if (!r.photos) r.photos = [];
  if (!r.summary) r.summary = "";
}
