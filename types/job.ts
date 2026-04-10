export type LossType = "water" | "fire" | "wind" | "mold" | "biohazard" | "general";
export type WaterCategory = 1 | 2 | 3;
export type WaterClass = 1 | 2 | 3 | 4;
export type StructureType = "single_family" | "multi_family" | "commercial" | "industrial";
export type InsuranceCarrier =
  | "State Farm"
  | "Farmers"
  | "Allstate"
  | "USAA"
  | "Liberty Mutual"
  | "Travelers"
  | "Other";

export type JobStatus =
  | "queued"
  | "extracting_frames"
  | "transcribing"
  | "analyzing"
  | "generating"
  | "complete"
  | "error";

export interface JobIntake {
  projectAddress: string;
  claimNumber?: string;
  insuranceCarrier?: InsuranceCarrier;
  policyNumber?: string;
  dateOfLoss: string;
  dateOfInspection: string;
  lossType: LossType;
  waterCategory?: WaterCategory;
  waterClass?: WaterClass;
  affectedAreaSqft: number;
  structureType: StructureType;
  contractorNotes?: string;
}

export interface Job {
  id: string;
  status: JobStatus;
  intake: JobIntake;
  createdAt: string;
  updatedAt: string;
  results?: JobResults;
  supplements: Supplement[];
  error?: string;
}

export interface JobResults {
  summary: string;
  affectedRooms: AffectedRoom[];
  scopeItems: ScopeItem[];
  estimateLines: EstimateLine[];
  overheadProfit: OverheadProfit;
  phases: Phase[];
  equipment: EquipmentItem[];
  dryingReadings: DryingReading[];
  materials: MaterialItem[];
  missingItemsChecklist: string[];
  adjusterNotes: string;
  photos: PhotoFrame[];
  totalMitigation: number;
  totalReconstruction: number;
  totalBeforeOP: number;
  totalWithOP: number;
}

export interface AffectedRoom {
  name: string;
  sqft: number;
  damageDescription: string;
  severity: "minor" | "moderate" | "severe";
  hiddenMoistureRisk: boolean;
}

export interface ScopeItem {
  room: string;
  trade: Trade;
  description: string;
  action: "Remove" | "Treat" | "Replace" | "Clean" | "Inspect";
  unit: Unit;
  qty: number;
  notes?: string;
}

export interface EstimateLine {
  description: string;
  section: EstimateSection;
  qty: number;
  unit: Unit;
  unitCost: number;
  total: number;
  xactimateCode?: string;
}

export interface OverheadProfit {
  overheadPct: number;
  profitPct: number;
  appliesToSections: EstimateSection[];
}

export interface Phase {
  phaseNumber: number;
  name: string;
  durationDays: number;
  tasks: PhaseTask[];
  crewType: string;
  permitsRequired: boolean;
}

export interface PhaseTask {
  task: string;
  trade: string;
  dependsOn: string | null;
  durationDays: number;
}

export interface EquipmentItem {
  type: string;
  qty: number;
  placement: string;
  durationDays: number;
  dailyRate: number;
  total: number;
}

export interface DryingReading {
  date: string;
  room: string;
  material: string;
  moisturePct: number;
  tempF: number;
  relativeHumidity: number;
  gpp: number;
  technician: string;
}

export interface MaterialItem {
  name: string;
  spec: string;
  qty: number;
  unit: string;
  estCost: number;
  trade: string;
  supplierNote?: string;
}

export interface Supplement {
  id: string;
  room: string;
  trade: Trade;
  description: string;
  qty: number;
  unit: Unit;
  unitCost: number;
  reason: string;
  status: "pending" | "approved" | "denied";
  dateAdded: string;
  section: EstimateSection;
}

export interface PhotoFrame {
  id: string;
  room: string;
  timestamp: number;
  base64?: string;
  damageTags: string[];
  caption?: string;
}

export type Trade =
  | "Demo"
  | "Dry-out"
  | "Structural"
  | "Electrical"
  | "Plumbing"
  | "HVAC"
  | "Finishes"
  | "Contents"
  | "General";

export type EstimateSection =
  | "Mitigation"
  | "Demo & Disposal"
  | "Structural"
  | "Electrical"
  | "Plumbing"
  | "HVAC"
  | "Finishes"
  | "Contents"
  | "Equipment"
  | "General";

export type Unit = "SF" | "LF" | "EA" | "SY" | "SQ" | "HR" | "LS" | "DAY";

export const WATER_CATEGORY_LABELS: Record<WaterCategory, string> = {
  1: "Category 1 — Clean water (supply line, rain)",
  2: "Category 2 — Grey water (appliance, HVAC condensate)",
  3: "Category 3 — Black water (sewage, flood, groundwater)",
};

export const WATER_CLASS_LABELS: Record<WaterClass, string> = {
  1: "Class 1 — Minimal evaporation (partial room, low porosity)",
  2: "Class 2 — Significant evaporation (entire room, carpet/pad)",
  3: "Class 3 — Greatest evaporation (walls, ceiling, insulation wet)",
  4: "Class 4 — Specialty drying (hardwood, concrete, plaster)",
};

export const INSURANCE_CARRIERS: InsuranceCarrier[] = [
  "State Farm",
  "Farmers",
  "Allstate",
  "USAA",
  "Liberty Mutual",
  "Travelers",
  "Other",
];

export const LOSS_TYPE_LABELS: Record<LossType, string> = {
  water: "Water Damage",
  fire: "Fire / Smoke Damage",
  wind: "Wind / Storm Damage",
  mold: "Mold Remediation",
  biohazard: "Biohazard",
  general: "General Damage",
};
