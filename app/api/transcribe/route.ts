import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const openaiKey = process.env.OPENAI_API_KEY;
    if (!openaiKey) {
      return NextResponse.json(
        { error: "OpenAI API key not configured" },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const audioFile = formData.get("audio") as File | null;

    if (!audioFile) {
      return NextResponse.json({ transcript: "" }); // No audio = empty transcript
    }

    // Forward to Whisper API
    const whisperForm = new FormData();
    whisperForm.append("file", audioFile);
    whisperForm.append("model", "whisper-1");
    whisperForm.append("language", "en");

    const whisperResponse = await fetch(
      "https://api.openai.com/v1/audio/transcriptions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openaiKey}`,
        },
        body: whisperForm,
      }
    );

    if (!whisperResponse.ok) {
      const errorBody = await whisperResponse.text();
      console.error("Whisper API error:", whisperResponse.status, errorBody);
      // Don't fail the whole pipeline — return empty transcript
      return NextResponse.json({ transcript: "", error: "Transcription failed" });
    }

    const data = await whisperResponse.json();
    return NextResponse.json({ transcript: data.text || "" });
  } catch (error: any) {
    console.error("Transcription error:", error);
    // Don't fail the whole pipeline
    return NextResponse.json({ transcript: "", error: error.message });
  }
}
