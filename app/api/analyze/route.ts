import { NextRequest, NextResponse } from "next/server";
import { LossType } from "@/types/job";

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

function getSystemPrompt(lossType: LossType): string {
  const lossSpecific: Record<string, string> = {
    water: `You are a senior restoration estimator certified in IICRC S500 Water Damage Restoration. Identify every affected room and material. Classify by porosity. Determine extract/treat/replace for each. Specify LGR dehumidifiers, air movers (qty by room), air scrubbers for Cat 2/3. Flag hidden moisture risks. Include antimicrobial treatment for Cat 2/3. Include pack-out, contents manipulation, temporary power, haul-away, deodorization, final cleaning.`,
    fire: `You are a senior restoration estimator certified in IICRC S700 Fire and Smoke Damage. Identify char zones, smoke penetration depth, soot type (wet/dry/protein/fuel). Specify thermal fogging, ozone, shellac primer requirements. Assess HVAC contamination. Classify contents as restorable vs total loss. Flag areas needing IH testing.`,
    mold: `You are a senior restoration estimator certified in IICRC S520 Mold Remediation. Identify growth areas and square footage. Specify containment type (mini/full/critical). Require negative air, HEPA filtration, regulated waste disposal. Flag that pre- and post-remediation IH air sampling is required. Scope cannot be finalized without IH report.`,
    biohazard: `You are a senior restoration estimator with biohazard experience. OSHA 29 CFR 1910.1030 applies. Specify Level C PPE minimum, regulated medical waste disposal, decontamination sequence. Flag licensed biohazard contractor requirement.`,
    wind: `You are a senior restoration estimator experienced in wind and storm damage per IICRC S800. Assess structural loading, roof damage, water intrusion from breaches. Identify temporary tarping needs and permanent repairs.`,
    general: `You are a senior restoration estimator with 20 years experience producing insurance-defensible scopes.`,
  };

  return `${lossSpecific[lossType] || lossSpecific.general}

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
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { frames, transcript, intake } = body;

    if (!frames || frames.length === 0) {
      return NextResponse.json(
        { error: "No frames provided. Please upload a video." },
        { status: 400 }
      );
    }

    const anthropicKey = process.env.ANTHROPIC_API_KEY;
    if (!anthropicKey) {
      return NextResponse.json(
        { error: "Anthropic API key not configured. Contact support." },
        { status: 500 }
      );
    }

    // Build Claude message — limit to 5 frames max to stay under payload limits
    const limitedFrames = frames.slice(0, 5);
    const systemPrompt = getSystemPrompt(intake.lossType as LossType);

    const userContent: any[] = [];

    for (const frame of limitedFrames) {
      const base64Data = frame.base64.replace(/^data:image\/\w+;base64,/, "");
      userContent.push({
        type: "image",
        source: {
          type: "base64",
          media_type: "image/jpeg",
          data: base64Data,
        },
      });
    }

    let contextText = `PROPERTY: ${intake.projectAddress}\n`;
    contextText += `DATE OF LOSS: ${intake.dateOfLoss}\n`;
    contextText += `LOSS TYPE: ${intake.lossType}\n`;
    if (intake.waterCategory) contextText += `WATER CATEGORY: ${intake.waterCategory}\n`;
    if (intake.waterClass) contextText += `WATER CLASS: ${intake.waterClass}\n`;
    contextText += `AFFECTED AREA: ${intake.affectedAreaSqft || "Unknown"} SF\n`;
    contextText += `STRUCTURE: ${intake.structureType}\n`;
    if (transcript) contextText += `\nCONTRACTOR AUDIO NOTES:\n${transcript}\n`;
    if (intake.contractorNotes) contextText += `\nCONTRACTOR WRITTEN NOTES:\n${intake.contractorNotes}\n`;
    contextText += `\nAnalyze these ${limitedFrames.length} frames. Return ONLY the JSON object — no other text.`;

    userContent.push({ type: "text", text: contextText });

    const claudeResponse = await fetch(
      "https://api.anthropic.com/v1/messages",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": anthropicKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 8192,
          system: systemPrompt,
          messages: [{ role: "user", content: userContent }],
        }),
      }
    );

    if (!claudeResponse.ok) {
      const errorBody = await claudeResponse.text();
      console.error("Claude API error:", claudeResponse.status, errorBody);
      return NextResponse.json(
        {
          error: `AI analysis failed (${claudeResponse.status}). ${
            claudeResponse.status === 429
              ? "Rate limited — try again in 30 seconds."
              : claudeResponse.status === 413
              ? "Video too large — try a shorter clip."
              : "Please try again."
          }`,
        },
        { status: 500 }
      );
    }

    const claudeData = await claudeResponse.json();
    const responseText = claudeData.content?.[0]?.text || "";

    if (!responseText) {
      return NextResponse.json(
        { error: "AI returned empty response. Please try again." },
        { status: 500 }
      );
    }

    // Parse JSON — try multiple strategies
    let results;
    try {
      results = JSON.parse(responseText);
    } catch {
      // Try extracting from code blocks
      const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch) {
        try {
          results = JSON.parse(jsonMatch[1].trim());
        } catch {
          // Fall through
        }
      }
      if (!results) {
        // Try finding the outermost JSON object
        const firstBrace = responseText.indexOf("{");
        const lastBrace = responseText.lastIndexOf("}");
        if (firstBrace !== -1 && lastBrace > firstBrace) {
          try {
            results = JSON.parse(responseText.substring(firstBrace, lastBrace + 1));
          } catch {
            // Fall through
          }
        }
      }
      if (!results) {
        console.error("Failed to parse Claude response:", responseText.substring(0, 1000));
        return NextResponse.json(
          {
            error: "AI response could not be parsed. This sometimes happens with complex damage. Please try again.",
            raw: responseText.substring(0, 200),
          },
          { status: 500 }
        );
      }
    }

    // Validate minimum required fields
    if (!results.affected_rooms && !results.affectedRooms) {
      return NextResponse.json(
        { error: "AI analysis incomplete — no rooms identified. Try uploading a clearer video.", raw: responseText.substring(0, 200) },
        { status: 500 }
      );
    }

    return NextResponse.json({ results });
  } catch (error: any) {
    console.error("Analysis error:", error);
    return NextResponse.json(
      { error: error.message || "Analysis failed. Please try again." },
      { status: 500 }
    );
  }
}
