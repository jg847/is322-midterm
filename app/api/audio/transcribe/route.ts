import { NextRequest, NextResponse } from "next/server";

import { transcribeAudioWithWhisper } from "@/core/audio/infrastructure/openai-whisper";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audio = formData.get("audio");

    if (!(audio instanceof File) || audio.size === 0) {
      return NextResponse.json({ error: "audio must be a non-empty file." }, { status: 400 });
    }

    const result = await transcribeAudioWithWhisper(audio);

    return NextResponse.json({
      transcript: result.transcript,
      model: result.model,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to transcribe audio.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}