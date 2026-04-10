import { EstimateLine, EstimateSection, OverheadProfit, Supplement } from "@/types/job";

const OP_ELIGIBLE_SECTIONS: EstimateSection[] = [
  "Structural",
  "Electrical",
  "Plumbing",
  "HVAC",
  "Finishes",
];

export interface EstimateSummary {
  sectionTotals: Record<EstimateSection, number>;
  mitigationTotal: number;
  reconstructionTotal: number;
  overheadAmount: number;
  profitAmount: number;
  opTotal: number;
  subtotalBeforeContingency: number;
  contingencyAmount: number;
  grandTotal: number;
}

export function calculateEstimate(
  lines: EstimateLine[],
  overheadProfit: OverheadProfit,
  supplements: Supplement[] = [],
  includeContingency: boolean = false
): EstimateSummary {
  // Calculate section totals from base estimate lines
  const sectionTotals: Record<EstimateSection, number> = {
    Mitigation: 0,
    "Demo & Disposal": 0,
    Structural: 0,
    Electrical: 0,
    Plumbing: 0,
    HVAC: 0,
    Finishes: 0,
    Contents: 0,
    Equipment: 0,
    General: 0,
  };

  for (const line of lines) {
    sectionTotals[line.section] += round(line.total);
  }

  // Add approved supplement items
  for (const supp of supplements) {
    if (supp.status === "approved") {
      sectionTotals[supp.section] += round(supp.qty * supp.unitCost);
    }
  }

  // Mitigation total = Mitigation + Equipment sections
  const mitigationTotal = round(
    sectionTotals["Mitigation"] + sectionTotals["Equipment"]
  );

  // Reconstruction total = everything except Mitigation and Equipment
  const reconstructionTotal = round(
    sectionTotals["Demo & Disposal"] +
      sectionTotals["Structural"] +
      sectionTotals["Electrical"] +
      sectionTotals["Plumbing"] +
      sectionTotals["HVAC"] +
      sectionTotals["Finishes"] +
      sectionTotals["Contents"] +
      sectionTotals["General"]
  );

  // O&P applies ONLY to eligible reconstruction sections
  // Two SEPARATE line items: Overhead (10%) and Profit (10%)
  const opEligibleTotal = OP_ELIGIBLE_SECTIONS.reduce(
    (sum, section) => sum + sectionTotals[section],
    0
  );

  const overheadAmount = round(opEligibleTotal * (overheadProfit.overheadPct / 100));
  const profitAmount = round(opEligibleTotal * (overheadProfit.profitPct / 100));
  const opTotal = round(overheadAmount + profitAmount);

  const subtotalBeforeContingency = round(
    mitigationTotal + reconstructionTotal + opTotal
  );

  const contingencyAmount = includeContingency
    ? round(subtotalBeforeContingency * 0.1)
    : 0;

  const grandTotal = round(subtotalBeforeContingency + contingencyAmount);

  return {
    sectionTotals,
    mitigationTotal,
    reconstructionTotal,
    overheadAmount,
    profitAmount,
    opTotal,
    subtotalBeforeContingency,
    contingencyAmount,
    grandTotal,
  };
}

export function getLinesBySection(
  lines: EstimateLine[],
  section: EstimateSection
): EstimateLine[] {
  return lines.filter((l) => l.section === section);
}

export const ESTIMATE_SECTIONS: EstimateSection[] = [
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

export function isOPEligible(section: EstimateSection): boolean {
  return OP_ELIGIBLE_SECTIONS.includes(section);
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
}
