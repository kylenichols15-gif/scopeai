import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 60;

const JSON_SCHEMA = `{
  "summary": "string — 2-3 sentence executive summary of damage",
  "affected_rooms": [{"name": "string", "sqft": number, "damage_description": "string", "severity": "minor|moderate|severe", "hidden_moisture_risk": boolean}],
  "scope_items": [{"room": "string", "trade": "Demo|Dry-out|Structural|Electrical|Plumbing|HVAC|Finishes|Contents|General", "description": "string", "action": "Remove|Treat|Replace|Clean|Inspect", "unit": "SF|LF|EA|SY|HR|LS|DAY", "qty": number}],
  "estimate_lines": [{"description": "string", "section": "Mitigation|Demo & Disposal|Structural|Electrical|Plumbing|HVAC|Finishes|Contents|Equipment|General", "qty": number, "unit": "SF|LF|EA|SY|HR|LS|DAY", "unit_cost": number, "total": number, "xactimate_code": "string or empty"}],
  "overhead_profit": {"overhead_pct": 10, "profit_pct": 10, "applies_to_sections": ["Structural","Electrical","Plumbing","HVAC","Finishes"]},
  "phases": [{"phase_number": number, "name": "string", "duration_days": number, "tasks": [{"task": "string", "trade": "string", "depends_on": "string or null", "duration_days": number}], "crew_type": "string", "permits_required": boolean}],
  "equipment": [{"type": "string", "qty": number, "placement": "string", "duration_days": number, "daily_rate": number, "total": number}],
  "materials": [{"name": "string", "spec": "string", "qty": number, "unit": "string", "est_cost": number, "trade": "string", "supplier_note": "string or empty"}],
  "drying_readings": [],
  "missing_items_checklist": ["string — items that may be present but not visible"],
  "adjuster_notes": "string — 2-3 sentences for insurance adjuster explaining scope decisions and IICRC compliance",
  "total_mitigation": number,
  "total_reconstruction": number,
  "total_before_op": number,
  "total_with_op": number
}`;

/**
 * This endpoint returns the system prompt and API key info needed for
 * client-side Claude API calls. The actual Claude call happens in the
 * browser to avoid Vercel's serverless function timeout.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { intake } = body;

    const anthropicKey = process.env.ANTHROPIC_API_KEY;
    if (!anthropicKey) {
      return NextResponse.json(
        { error: "Anthropic API key not configured. Contact support." },
        { status: 500 }
      );
    }

    const lossType = intake?.lossType || "general";

    const lossSpecific: Record<string, string> = {
      water: `You are a senior restoration estimator certified in IICRC S500 Water Damage Restoration. Identify every affected room and material. Classify by porosity. Determine extract/treat/replace for each. Specify LGR dehumidifiers, air movers (qty by room), air scrubbers for Cat 2/3. Flag hidden moisture risks. Include antimicrobial treatment for Cat 2/3. Include pack-out, contents manipulation, temporary power, haul-away, deodorization, final cleaning.`,
      fire: `You are a senior restoration estimator certified in IICRC S700 Fire and Smoke Damage. Identify char zones, smoke penetration depth, soot type (wet/dry/protein/fuel). Specify thermal fogging, ozone, shellac primer requirements. Assess HVAC contamination. Classify contents as restorable vs total loss. Flag areas needing IH testing.`,
      mold: `You are a senior restoration estimator certified in IICRC S520 Mold Remediation. Identify growth areas and square footage. Specify containment type (mini/full/critical). Require negative air, HEPA filtration, regulated waste disposal. Flag that pre- and post-remediation IH air sampling is required. Scope cannot be finalized without IH report.`,
      biohazard: `You are a senior restoration estimator with biohazard experience. OSHA 29 CFR 1910.1030 applies. Specify Level C PPE minimum, regulated medical waste disposal, decontamination sequence. Flag licensed biohazard contractor requirement.`,
      wind: `You are a senior restoration estimator experienced in wind and storm damage per IICRC S800. Assess structural loading, roof damage, water intrusion from breaches. Identify temporary tarping needs and permanent repairs.`,
      general: `You are a senior restoration estimator with 20 years experience producing insurance-defensible scopes.`,
    };

    const systemPrompt = `${lossSpecific[lossType] || lossSpecific.general}

You produce insurance-defensible scopes accepted by major carriers. You think like both a contractor and an adjuster.

Analyze the walkthrough video frames and generate a complete restoration scope. Be specific with quantities — use realistic measurements based on what you see. Include commonly overlooked line items.

CRITICAL: Return ONLY valid JSON. No text before or after. No markdown. No explanation. Use this EXACT structure:
${JSON_SCHEMA}

RULES:
- Every scope item MUST have a matching estimate line
- O&P is 10% overhead + 10% profit on Structural, Electrical, Plumbing, HVAC, Finishes ONLY
- Use realistic unit costs for the Kentucky/Southeast US market
- Include Xactimate codes where you know them (leave empty string if unsure)
- total = qty × unit_cost for each estimate line
- total_mitigation = sum of Mitigation + Equipment sections
- total_reconstruction = sum of all other sections
- total_before_op = total_mitigation + total_reconstruction
- total_with_op = total_before_op + overhead + profit amounts`;

    return NextResponse.json({
      apiKey: anthropicKey,
      systemPrompt,
      model: "claude-sonnet-4-20250514",
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to prepare analysis" },
      { status: 500 }
    );
  }
}
