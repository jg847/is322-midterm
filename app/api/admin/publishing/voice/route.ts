import { NextRequest, NextResponse } from "next/server";

import { transcribeAudioWithWhisper } from "@/core/audio/infrastructure/openai-whisper";
import { CookieCurrentSessionProvider } from "@/core/auth/infrastructure/cookie-current-session";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";
import { publishVoiceUpdate } from "@/core/publishing/application/use-cases/publish-voice-update";

export const runtime = "nodejs";

function resolveAudioExtension(file: File): string {
  const nameParts = file.name.split(".");

  if (nameParts.length > 1) {
    return nameParts[nameParts.length - 1].toLowerCase();
  }

  if (file.type.includes("webm")) {
    return "webm";
  }

  if (file.type.includes("mpeg")) {
    return "mp3";
  }

  return "wav";
}

export async function POST(request: NextRequest) {
  const authRepository = getAuthRepository();
  const session = await new CookieCurrentSessionProvider(request, authRepository).getCurrentSession();

  if (session.role !== "owner_admin") {
    return NextResponse.json({ error: "Owner/admin access required." }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const audio = formData.get("audio");

    if (!(audio instanceof File) || audio.size === 0) {
      return NextResponse.json({ error: "audio must be a non-empty file." }, { status: 400 });
    }

    const transcription = await transcribeAudioWithWhisper(audio);
    const audioBuffer = Buffer.from(await audio.arrayBuffer());
    const result = await publishVoiceUpdate({
      actorUserId: session.userId,
      transcript: transcription.transcript,
      audioBuffer,
      audioMimeType: audio.type || "audio/webm",
      audioExtension: resolveAudioExtension(audio),
    });

    if (result.publishJob.status !== "published") {
      return NextResponse.json(
        {
          error: result.publishJob.errorMessage ?? "Unable to publish the voice update.",
          transcript: result.publishJob.transcript,
          publishJob: result.publishJob,
        },
        { status: 400 },
      );
    }

    return NextResponse.json({
      transcript: result.publishJob.transcript,
      publishJob: result.publishJob,
      model: transcription.model,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to process the voice publish request.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}