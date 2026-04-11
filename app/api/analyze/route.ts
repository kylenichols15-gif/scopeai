import { NextRequest, NextResponse } from "next/server";
import { getSystemPrompt } from "@/lib/claudePrompts";
import { LossType } from "@/types/job";

export const maxDuration = 120; // Vercel Pro: 5 min, Hobby: 60s — set to 120 for safety

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      frames, // array of { timestamp, base64 } — base64 includes data:image/jpeg;base64, prefix
      transcript,
      intake,
    } = body;

    if (!frames || frames.length === 0) {
      return NextResponse.json(
        { error: "No frames provided" },
        { status: 400 }
      );
    }

    const anthropicKey = process.env.ANTHROPIC_API_KEY;
    if (!anthropicKey) {
      return NextResponse.json(
        { error: "Anthropic API key not configured" },
        { status: 500 }
      );
    }

    // Build Claude message with images
    const systemPrompt = getSystemPrompt(intake.lossType as LossType);

    const userContent: any[] = [];

    // Add each frame as an image
    for (const frame of frames) {
      // Strip data URL prefix to get raw base64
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

    // Add text context
    let contextText = `Property Address: ${intake.projectAddress}\n`;
    contextText += `Date of Loss: ${intake.dateOfLoss}\n`;
    contextText += `Loss Type: ${intake.lossType}\n`;
    if (intake.waterCategory)
      contextText += `Water Category: ${intake.waterCategory}\n`;
    if (intake.waterClass)
      contextText += `Water Class: ${intake.waterClass}\n`;
    contextText += `Affected Area: ${intake.affectedAreaSqft} SF\n`;
    contextText += `Structure Type: ${intake.structureType}\n`;

    if (transcript) {
      contextText += `\nAudio Transcript from Walkthrough:\n${transcript}\n`;
    }

    if (intake.contractorNotes) {
      contextText += `\nContractor Notes (HIGH PRIORITY):\n${intake.contractorNotes}\n`;
    }

    contextText += `\nAnalyze these ${frames.length} frames from the walkthrough video and generate a complete scope of work, cost estimate, job plan, equipment plan, material list, and drying protocol. Return ONLY valid JSON matching the JobResults schema described in your instructions.`;

    userContent.push({ type: "text", text: contextText });

    // Call Claude API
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
          messages: [
            {
              role: "user",
              content: userContent,
            },
          ],
        }),
      }
    );

    if (!claudeResponse.ok) {
      const errorBody = await claudeResponse.text();
      console.error("Claude API error:", claudeResponse.status, errorBody);
      return NextResponse.json(
        { error: `Claude API error: ${claudeResponse.status}` },
        { status: 500 }
      );
    }

    const claudeData = await claudeResponse.json();
    const responseText =
      claudeData.content?.[0]?.text || "";

    // Parse JSON from Claude's response
    let results;
    try {
      // Try parsing directly
      results = JSON.parse(responseText);
    } catch {
      // Try extracting JSON from markdown code blocks
      const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch) {
        results = JSON.parse(jsonMatch[1].trim());
      } else {
        // Try finding JSON object in the response
        const braceMatch = responseText.match(/\{[\s\S]*\}/);
        if (braceMatch) {
          results = JSON.parse(braceMatch[0]);
        } else {
          return NextResponse.json(
            { error: "Failed to parse Claude response as JSON", raw: responseText.substring(0, 500) },
            { status: 500 }
          );
        }
      }
    }

    return NextResponse.json({ results });
  } catch (error: any) {
    console.error("Analysis error:", error);
    return NextResponse.json(
      { error: error.message || "Analysis failed" },
      { status: 500 }
    );
  }
}
